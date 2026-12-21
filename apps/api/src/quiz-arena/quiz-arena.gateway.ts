import { Logger } from '@nestjs/common';
import {
  ConnectedSocket,
  MessageBody,
  type OnGatewayConnection,
  type OnGatewayDisconnect,
  type OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';
import { MatchmakingService } from './services/matchmaking.service';
import { QuestionService } from './services/question.service';
import { RoomManagerService } from './services/room-manager.service';
import { ScoringService } from './services/scoring.service';
import type { CreateRoomPayload, JoinRoomPayload, SubmitAnswerPayload } from './types/quiz-events';

interface AuthenticatedSocket extends Socket {
  data: {
    userId: string;
    roomId?: string;
    participantId?: string;
  };
}

interface QuestionData {
  word: string;
  questionType: string;
  questionText: string;
  options: string[];
  correctAnswer: number;
  imageUrl?: string;
  audioUrl?: string;
}

// Available power-up types
type PowerUpType = 'freeze' | 'fifty_fifty' | 'skip';

// Track active game state
interface GameState {
  questions: QuestionData[];
  currentQuestionIndex: number;
  questionStartTime: number;
  answersReceived: Map<string, { answer: number; responseTime: number }>;
  timePerQuestion: number;
  questionTimer?: NodeJS.Timeout;
  usedPowerUps: Map<string, PowerUpType>; // participantId -> used powerup
  frozenPlayers: Set<string>; // players with extra time
}

@WebSocketGateway({
  namespace: '/quiz-arena',
  cors: {
    origin: '*',
    credentials: true,
  },
})
export class QuizArenaGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(QuizArenaGateway.name);
  private readonly activeGames = new Map<string, GameState>();

  constructor(
    private readonly roomManager: RoomManagerService,
    private readonly questionService: QuestionService,
    private readonly scoringService: ScoringService,
    private readonly matchmaking: MatchmakingService
  ) {}

  afterInit() {
    this.logger.log('Quiz Arena WebSocket Gateway initialized');
  }

  async handleConnection(client: AuthenticatedSocket) {
    const token = client.handshake.auth?.token;
    if (!token) {
      this.logger.warn('Connection rejected: No auth token');
      client.disconnect();
      return;
    }

    const userId = client.handshake.auth?.userId;
    if (!userId) {
      client.disconnect();
      return;
    }

    client.data.userId = userId;
    this.logger.log(`Client connected: ${client.id}, User: ${userId}`);
  }

  handleDisconnect(client: AuthenticatedSocket) {
    const { userId, roomId } = client.data;
    this.logger.log(`Client disconnected: ${client.id}, User: ${userId}`);

    if (roomId && userId) {
      this.handleLeaveRoom(client);
    }
  }

  @SubscribeMessage('room:create')
  async handleCreateRoom(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() payload: CreateRoomPayload
  ) {
    try {
      const { userId } = client.data;
      const room = await this.roomManager.createRoom(userId, payload.name, payload.settings);

      const participant = await this.roomManager.addParticipant(
        room.id,
        userId,
        payload.name.substring(0, 20),
        undefined,
        true
      );

      client.join(room.id);
      client.data.roomId = room.id;
      client.data.participantId = participant.id;

      client.emit('room:created', {
        room: await this.roomManager.findById(room.id),
        code: room.code,
      });

      this.logger.log(`Room created: ${room.code}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to create room';
      client.emit('error', { message });
    }
  }

  @SubscribeMessage('room:join')
  async handleJoinRoom(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() payload: JoinRoomPayload
  ) {
    try {
      const { userId } = client.data;
      const room = await this.roomManager.findByCode(payload.code);

      if (!room) {
        client.emit('error', { message: 'Room not found' });
        return;
      }

      const participant = await this.roomManager.addParticipant(
        room.id,
        userId,
        payload.nickname,
        payload.avatar
      );

      client.join(room.id);
      client.data.roomId = room.id;
      client.data.participantId = participant.id;

      const updatedRoom = await this.roomManager.findById(room.id);
      this.server.to(room.id).emit('room:updated', { room: updatedRoom });
      this.server.to(room.id).emit('player:joined', { player: participant });

      this.logger.log(`Player ${payload.nickname} joined room ${room.code}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to join room';
      client.emit('error', { message });
    }
  }

  @SubscribeMessage('room:leave')
  async handleLeaveRoom(@ConnectedSocket() client: AuthenticatedSocket) {
    const { userId, roomId } = client.data;

    if (!roomId) return;

    try {
      const participant = await this.roomManager.removeParticipant(roomId, userId);

      if (participant) {
        client.leave(roomId);
        client.data.roomId = undefined;
        client.data.participantId = undefined;

        this.server.to(roomId).emit('player:left', { userId });

        const room = await this.roomManager.findById(roomId);
        if (room && room.participants.length > 0) {
          this.server.to(roomId).emit('room:updated', { room });
        } else if (room) {
          await this.roomManager.updateStatus(roomId, 'CANCELLED');
          this.activeGames.delete(roomId);
        }
      }
    } catch (error) {
      this.logger.error('Error leaving room:', error);
    }
  }

  @SubscribeMessage('room:ready')
  async handlePlayerReady(@ConnectedSocket() client: AuthenticatedSocket) {
    const { userId, roomId } = client.data;

    if (!roomId) {
      client.emit('error', { message: 'Not in a room' });
      return;
    }

    try {
      const participant = await this.roomManager.toggleReady(roomId, userId);
      this.server.to(roomId).emit('player:ready', {
        userId,
        isReady: participant.isReady,
      });

      const room = await this.roomManager.findById(roomId);
      if (room && room.participants.length >= 2 && room.participants.every((p) => p.isReady)) {
        this.server.to(roomId).emit('room:all_ready');
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update ready status';
      client.emit('error', { message });
    }
  }

  @SubscribeMessage('game:start')
  async handleStartGame(@ConnectedSocket() client: AuthenticatedSocket) {
    const { userId, roomId } = client.data;

    if (!roomId) {
      client.emit('error', { message: 'Not in a room' });
      return;
    }

    try {
      const room = await this.roomManager.findById(roomId);

      if (!room) {
        client.emit('error', { message: 'Room not found' });
        return;
      }

      if (room.hostId !== userId) {
        client.emit('error', { message: 'Only host can start the game' });
        return;
      }

      if (room.participants.length < 2) {
        client.emit('error', { message: 'Need at least 2 players' });
        return;
      }

      // Update room status
      await this.roomManager.updateStatus(roomId, 'STARTING');

      // Generate questions
      const questionCount = room.questionCount || 10;
      const timePerQuestion = room.timePerQuestion || 15;
      const questions = await this.questionService.generateQuestions(roomId, questionCount);

      if (questions.length === 0) {
        client.emit('error', { message: 'Failed to generate questions' });
        await this.roomManager.updateStatus(roomId, 'WAITING');
        return;
      }

      // Save questions to DB
      await this.questionService.saveQuestionsToRoom(roomId, questions);

      // Initialize game state
      this.activeGames.set(roomId, {
        questions,
        currentQuestionIndex: -1,
        questionStartTime: 0,
        answersReceived: new Map(),
        timePerQuestion,
        usedPowerUps: new Map(),
        frozenPlayers: new Set(),
      });

      // Countdown
      for (let i = 3; i > 0; i--) {
        this.server.to(roomId).emit('game:countdown', { seconds: i });
        await this.delay(1000);
      }

      // Start game
      await this.roomManager.updateStatus(roomId, 'IN_PROGRESS');
      this.server.to(roomId).emit('game:started');

      // Send first question
      await this.sendNextQuestion(roomId);

      this.logger.log(`Game started in room ${room.code}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to start game';
      client.emit('error', { message });
    }
  }

  @SubscribeMessage('answer:submit')
  async handleSubmitAnswer(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() payload: SubmitAnswerPayload
  ) {
    const { participantId, roomId } = client.data;

    if (!roomId || !participantId) {
      client.emit('error', { message: 'Not in a game' });
      return;
    }

    const gameState = this.activeGames.get(roomId);
    if (!gameState) {
      client.emit('error', { message: 'Game not in progress' });
      return;
    }

    try {
      // Record answer
      gameState.answersReceived.set(participantId, {
        answer: payload.answer,
        responseTime: payload.responseTime,
      });

      const currentQuestion = gameState.questions[gameState.currentQuestionIndex];
      const isCorrect = payload.answer === currentQuestion.correctAnswer;

      // Process answer and calculate score (questionId is constructed from index)
      const questionId = `${roomId}-q-${gameState.currentQuestionIndex}`;
      const result = await this.scoringService.processAnswer(
        participantId,
        questionId,
        payload.answer,
        payload.responseTime
      );

      // Send result to player
      client.emit('answer:result', {
        correct: isCorrect,
        correctAnswer: currentQuestion.correctAnswer,
        pointsEarned: result.pointsEarned,
        newScore: result.newScore,
        streak: result.streak,
      });

      this.logger.log(
        `Answer received from ${participantId}: ${payload.answer} (correct: ${isCorrect})`
      );

      // Check if all players answered
      const room = await this.roomManager.findById(roomId);
      if (room && gameState.answersReceived.size >= room.participants.length) {
        // Clear timer and move to next question
        if (gameState.questionTimer) {
          clearTimeout(gameState.questionTimer);
        }
        await this.handleQuestionEnd(roomId);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to submit answer';
      client.emit('error', { message });
    }
  }

  private async sendNextQuestion(roomId: string) {
    const gameState = this.activeGames.get(roomId);
    if (!gameState) return;

    gameState.currentQuestionIndex++;
    gameState.answersReceived.clear();

    // Check if game is over
    if (gameState.currentQuestionIndex >= gameState.questions.length) {
      await this.handleGameEnd(roomId);
      return;
    }

    const question = gameState.questions[gameState.currentQuestionIndex];
    gameState.questionStartTime = Date.now();

    // Send question to all players (without correct answer)
    this.server.to(roomId).emit('game:question', {
      id: `q-${gameState.currentQuestionIndex}`,
      index: gameState.currentQuestionIndex,
      total: gameState.questions.length,
      questionText: question.questionText,
      options: question.options,
      questionType: question.questionType,
      imageUrl: question.imageUrl || null,
      audioUrl: question.audioUrl || null,
      timeLimit: gameState.timePerQuestion,
      startTime: gameState.questionStartTime,
    });

    // Set timer for question end
    gameState.questionTimer = setTimeout(() => {
      this.handleQuestionEnd(roomId);
    }, gameState.timePerQuestion * 1000);

    this.logger.log(
      `Sent question ${gameState.currentQuestionIndex + 1}/${gameState.questions.length} to room ${roomId}`
    );
  }

  private async handleQuestionEnd(roomId: string) {
    const gameState = this.activeGames.get(roomId);
    if (!gameState) return;

    const currentQuestion = gameState.questions[gameState.currentQuestionIndex];

    // Reveal correct answer
    this.server.to(roomId).emit('game:question_end', {
      correctAnswer: currentQuestion.correctAnswer,
      stats: {
        totalAnswers: gameState.answersReceived.size,
      },
    });

    // Send updated leaderboard
    const leaderboard = await this.scoringService.getLeaderboard(roomId);
    this.server.to(roomId).emit('game:leaderboard', {
      rankings: leaderboard.map((entry, index) => ({
        ...entry,
        rank: index + 1,
      })),
    });

    // Wait before next question
    await this.delay(3000);

    // Send next question
    await this.sendNextQuestion(roomId);
  }

  private async handleGameEnd(roomId: string) {
    const gameState = this.activeGames.get(roomId);
    if (!gameState) return;

    try {
      // Update room status
      await this.roomManager.updateStatus(roomId, 'FINISHED');

      // Calculate and award rewards
      const rewardsMap = await this.scoringService.finalizeGame(roomId);

      // Get final leaderboard
      const leaderboard = await this.scoringService.getLeaderboard(roomId);
      const rankings = leaderboard.map((entry, index) => ({
        participantId: entry.id,
        userId: entry.userId,
        nickname: entry.nickname,
        avatar: entry.avatar,
        score: entry.score,
        correctAnswers: entry.correctAnswers,
        rank: index + 1,
      }));

      // Send results to all players
      for (const [participantId, rewards] of rewardsMap.entries()) {
        const participant = rankings.find((r) => r.participantId === participantId);
        if (participant) {
          // Find socket for this participant and send personalized results
          this.server.to(roomId).emit('game:finished', {
            rankings,
            rewards: {
              xpEarned: rewards.xpEarned,
              seedsEarned: rewards.seedsEarned,
              rank: participant.rank,
            },
          });
        }
      }

      // Cleanup
      this.activeGames.delete(roomId);

      this.logger.log(`Game ended in room ${roomId}`);
    } catch (error) {
      this.logger.error('Error ending game:', error);
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  // ============== Quick Match ==============

  @SubscribeMessage('quickmatch:join')
  async handleQuickMatchJoin(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() payload: { nickname: string }
  ) {
    const { userId } = client.data;
    if (!userId) {
      client.emit('error', { message: 'Not authenticated' });
      return;
    }

    // Add to matchmaking queue
    this.matchmaking.addToQueue(client.id, userId, payload.nickname || 'Player');

    // Notify player of queue status
    client.emit('quickmatch:queued', {
      position: this.matchmaking.getQueuePosition(client.id),
      queueSize: this.matchmaking.getQueueSize(),
    });

    // Try to form a match
    await this.tryFormMatch();
  }

  private async tryFormMatch() {
    if (!this.matchmaking.canFormMatch()) return;

    const players = this.matchmaking.getMatchPlayers();
    if (players.length === 0) return;

    try {
      const roomId = await this.matchmaking.createQuickMatchRoom(players);
      const room = await this.roomManager.getRoom(roomId);

      if (!room) return;

      // Notify all matched players
      for (const player of players) {
        const socket = this.server.sockets.sockets.get(player.socketId);
        if (socket) {
          socket.join(roomId);
          (socket as AuthenticatedSocket).data.roomId = roomId;
          socket.emit('quickmatch:found', { room, message: 'Match found!' });
        }
      }

      // Auto-start game after delay
      setTimeout(() => this.autoStartQuickMatch(roomId), 3000);
    } catch (error) {
      this.logger.error('Error creating quick match room:', error);
      this.notifyMatchError(players);
    }
  }

  private notifyMatchError(players: { socketId: string }[]) {
    for (const player of players) {
      const socket = this.server.sockets.sockets.get(player.socketId);
      if (socket) {
        socket.emit('quickmatch:error', { message: 'Failed to create match.' });
      }
    }
  }

  @SubscribeMessage('quickmatch:cancel')
  handleQuickMatchCancel(@ConnectedSocket() client: AuthenticatedSocket) {
    const removed = this.matchmaking.removeFromQueue(client.id);
    client.emit('quickmatch:cancelled', { wasInQueue: removed });
  }

  private async autoStartQuickMatch(roomId: string) {
    try {
      const room = await this.roomManager.getRoom(roomId);
      if (!room || room.status !== 'WAITING') return;

      // Update room status
      await this.roomManager.updateStatus(roomId, 'IN_PROGRESS');

      // Generate questions
      const questions = await this.questionService.generateQuestions(
        roomId,
        room.questionCount || 10
      );

      if (questions.length === 0) {
        this.server.to(roomId).emit('error', { message: 'Failed to generate questions' });
        await this.roomManager.updateStatus(roomId, 'CANCELLED');
        return;
      }

      await this.questionService.saveQuestionsToRoom(roomId, questions);

      // Initialize game state
      this.activeGames.set(roomId, {
        questions,
        currentQuestionIndex: -1,
        questionStartTime: 0,
        answersReceived: new Map(),
        timePerQuestion: room.timePerQuestion || 15,
        usedPowerUps: new Map(),
        frozenPlayers: new Set(),
      });

      // Countdown
      for (let i = 3; i > 0; i--) {
        this.server.to(roomId).emit('game:countdown', { count: i });
        await this.delay(1000);
      }

      // Start game
      this.server.to(roomId).emit('game:started', {
        totalQuestions: questions.length,
        timePerQuestion: room.timePerQuestion || 15,
      });

      // Send first question
      this.sendNextQuestion(roomId);

      this.logger.log(`Quick match started in room ${roomId}`);
    } catch (error) {
      this.logger.error('Error auto-starting quick match:', error);
    }
  }

  // ============ CHAT & EMOJI ============

  @SubscribeMessage('chat:send')
  async handleChatMessage(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() payload: { message: string }
  ) {
    const { roomId, participantId } = client.data;
    if (!roomId || !participantId) return;

    // Sanitize and limit message length
    const message = payload.message?.trim().slice(0, 200);
    if (!message) return;

    // Get participant info
    const room = await this.roomManager.getRoom(roomId);
    const participant = room?.participants.find((p) => p.id === participantId);
    if (!participant) return;

    this.server.to(roomId).emit('chat:message', {
      id: `msg-${Date.now()}`,
      participantId,
      nickname: participant.nickname,
      avatar: participant.avatar,
      message,
      timestamp: Date.now(),
    });
  }

  @SubscribeMessage('chat:emoji')
  async handleEmojiReaction(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() payload: { emoji: string }
  ) {
    const { roomId, participantId } = client.data;
    if (!roomId || !participantId) return;

    // Limit to common emojis
    const allowedEmojis = ['👍', '🔥', '😂', '😮', '❤️', '🎉', '😢', '💪', '🤔', '👏'];
    const emoji = allowedEmojis.includes(payload.emoji) ? payload.emoji : '👍';

    const room = await this.roomManager.getRoom(roomId);
    const participant = room?.participants.find((p) => p.id === participantId);
    if (!participant) return;

    this.server.to(roomId).emit('chat:emoji', {
      participantId,
      nickname: participant.nickname,
      emoji,
      timestamp: Date.now(),
    });
  }

  // ============ POWER-UPS ============

  @SubscribeMessage('powerup:use')
  async handlePowerUp(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() payload: { type: PowerUpType }
  ) {
    const { roomId, participantId } = client.data;
    if (!roomId || !participantId) return;

    const gameState = this.activeGames.get(roomId);
    if (!gameState || gameState.currentQuestionIndex < 0) {
      client.emit('powerup:error', { message: 'No active question' });
      return;
    }

    // Check if already used power-up this question
    if (gameState.usedPowerUps.has(participantId)) {
      client.emit('powerup:error', { message: 'Already used power-up this question' });
      return;
    }

    const currentQuestion = gameState.questions[gameState.currentQuestionIndex];
    if (!currentQuestion) return;

    // Mark as used
    gameState.usedPowerUps.set(participantId, payload.type);

    switch (payload.type) {
      case 'freeze': {
        // Add 5 seconds extra time for this player
        gameState.frozenPlayers.add(participantId);
        client.emit('powerup:activated', {
          type: 'freeze',
          effect: { extraTime: 5 },
        });
        this.server.to(roomId).emit('powerup:used', {
          participantId,
          type: 'freeze',
        });
        break;
      }

      case 'fifty_fifty': {
        // Remove 2 wrong options, keep correct + 1 random
        const correctIndex = currentQuestion.correctAnswer;
        const wrongIndices = currentQuestion.options
          .map((_, i) => i)
          .filter((i) => i !== correctIndex);

        // Keep 1 random wrong option
        const keepWrongIndex = wrongIndices[Math.floor(Math.random() * wrongIndices.length)];
        const hideIndices = wrongIndices.filter((i) => i !== keepWrongIndex);

        client.emit('powerup:activated', {
          type: 'fifty_fifty',
          effect: { hideOptions: hideIndices },
        });
        this.server.to(roomId).emit('powerup:used', {
          participantId,
          type: 'fifty_fifty',
        });
        break;
      }

      case 'skip': {
        // Award 50% of base points and mark as answered
        const skipPoints = 50;

        // Mark as answered with skip
        gameState.answersReceived.set(participantId, {
          answer: -1, // Special value for skip
          responseTime: 0,
        });

        client.emit('powerup:activated', {
          type: 'skip',
          effect: { pointsAwarded: skipPoints },
        });
        this.server.to(roomId).emit('powerup:used', {
          participantId,
          type: 'skip',
        });
        break;
      }
    }
  }
}
