'use client';

import { useAuthStore } from '@/stores/auth-store';
import {
  type AnswerResult,
  type GameResults,
  type LeaderboardEntry,
  type Participant,
  type Question,
  type QuizRoom,
  useQuizArenaStore,
} from '@/stores/quiz-arena-store';
import { useCallback, useEffect, useRef, useState } from 'react';
import { type Socket, io } from 'socket.io-client';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

interface CreateRoomOptions {
  name: string;
  questionCount?: number;
  timePerQuestion?: number;
  category?: string;
  difficulty?: string;
  maxPlayers?: number;
}

interface JoinRoomOptions {
  code: string;
  nickname: string;
  avatar?: string;
}

export function useQuizSocket() {
  const socketRef = useRef<Socket | null>(null);
  const { accessToken, user } = useAuthStore();
  const [isConnecting, setIsConnecting] = useState(false);

  const {
    isConnected,
    room,
    currentQuestion,
    leaderboard,
    gameResults,
    countdown,
    selectedAnswer,
    hasAnswered,
    timeRemaining,
    setConnected,
    setError,
    setRoom,
    setMyParticipantId,
    addParticipant,
    removeParticipant,
    updateParticipantReady,
    setCurrentQuestion,
    setAnswerResult,
    selectAnswer,
    setHasAnswered,
    setLeaderboard,
    setGameResults,
    setCountdown,
    setTimeRemaining,
    reset,
  } = useQuizArenaStore();

  // Connect to socket
  const connect = useCallback(() => {
    if (socketRef.current?.connected || !accessToken || !user) return;

    setIsConnecting(true);

    const socket = io(`${API_URL}/quiz-arena`, {
      auth: {
        token: accessToken,
        userId: user.id,
      },
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 10000,
    });

    // Connection events
    socket.on('connect', () => {
      setConnected(true);
      setIsConnecting(false);
      setError(null);

      // Auto-rejoin room if we were in one (use sessionStorage as source of truth)
      const savedRoomCode = sessionStorage.getItem('quiz-arena-room');
      if (savedRoomCode) {
        socket.emit('room:rejoin', { code: savedRoomCode });
      }
    });

    socket.on('disconnect', (reason) => {
      setConnected(false);

      // Only set reconnecting if it's a temporary disconnect
      if (reason === 'io server disconnect') {
        // Server disconnected us, need manual reconnect
        setError('Disconnected by server');
      } else {
        // Attempting auto-reconnect
        setIsConnecting(true);
      }
    });

    socket.on('reconnect', () => {
      setConnected(true);
      setIsConnecting(false);
      setError(null);
    });

    socket.on('reconnect_attempt', () => {
      // Reconnection in progress
    });

    socket.on('reconnect_failed', () => {
      setIsConnecting(false);
      setError('Failed to reconnect. Please refresh the page.');
    });

    socket.on('connect_error', (err) => {
      setError(err.message);
      setIsConnecting(false);
    });

    // Room events
    socket.on('room:created', ({ room }: { room: QuizRoom }) => {
      setRoom(room);
      const myParticipant = room.participants.find((p) => p.userId === user.id);
      if (myParticipant) setMyParticipantId(myParticipant.id);
    });

    socket.on('room:updated', ({ room }: { room: QuizRoom }) => {
      setRoom(room);
    });

    socket.on('player:joined', ({ player }: { player: Participant }) => {
      addParticipant(player);
    });

    socket.on('player:left', ({ userId }: { userId: string }) => {
      removeParticipant(userId);
    });

    socket.on('player:ready', ({ userId, isReady }: { userId: string; isReady: boolean }) => {
      updateParticipantReady(userId, isReady);
    });

    socket.on('room:all_ready', () => {
      // All players ready - host can start
    });

    // Game events
    socket.on('game:countdown', ({ seconds }: { seconds: number }) => {
      setCountdown(seconds);
    });

    socket.on('game:started', () => {
      setCountdown(null);
    });

    socket.on('game:question', (question: Question) => {
      setCurrentQuestion(question);
      setCountdown(null);
      setTimeRemaining(question.timeLimit);
    });

    socket.on('answer:result', (result: AnswerResult) => {
      setAnswerResult(result);
    });

    socket.on('game:question_end', () => {
      // Question end event - results will be shown separately
    });

    socket.on('game:leaderboard', ({ rankings }: { rankings: LeaderboardEntry[] }) => {
      setLeaderboard(rankings);
    });

    socket.on('game:finished', (results: GameResults) => {
      setGameResults(results);
    });

    // Error handling
    socket.on('error', ({ message }: { message: string }) => {
      setError(message);
    });

    socketRef.current = socket;
  }, [
    accessToken,
    user,
    setConnected,
    setError,
    setRoom,
    setMyParticipantId,
    addParticipant,
    removeParticipant,
    updateParticipantReady,
    setCurrentQuestion,
    setAnswerResult,
    setLeaderboard,
    setGameResults,
    setCountdown,
    setTimeRemaining,
  ]);

  // Disconnect
  const disconnect = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    reset();
  }, [reset]);

  // Auto-connect on mount
  useEffect(() => {
    if (accessToken && user) {
      connect();
    }

    return () => {
      disconnect();
    };
  }, [accessToken, user, connect, disconnect]);

  // Timer for questions
  useEffect(() => {
    if (!currentQuestion || timeRemaining <= 0) return;

    const timer = setInterval(() => {
      setTimeRemaining(timeRemaining - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [currentQuestion, timeRemaining, setTimeRemaining]);

  // Actions
  const createRoom = useCallback((options: CreateRoomOptions) => {
    socketRef.current?.emit('room:create', {
      name: options.name,
      settings: {
        questionCount: options.questionCount,
        timePerQuestion: options.timePerQuestion,
        category: options.category,
        difficulty: options.difficulty,
        maxPlayers: options.maxPlayers,
      },
    });
  }, []);

  const joinRoom = useCallback((options: JoinRoomOptions) => {
    const code = options.code.toUpperCase();
    socketRef.current?.emit('room:join', {
      code,
      nickname: options.nickname,
      avatar: options.avatar,
    });
    // Save room code for reconnection
    sessionStorage.setItem('quiz-arena-room', code);
  }, []);

  const leaveRoom = useCallback(() => {
    socketRef.current?.emit('room:leave');
    setRoom(null);
    // Clear saved room code
    sessionStorage.removeItem('quiz-arena-room');
  }, [setRoom]);

  const toggleReady = useCallback(() => {
    socketRef.current?.emit('room:ready');
  }, []);

  const startGame = useCallback(() => {
    socketRef.current?.emit('game:start');
  }, []);

  const submitAnswer = useCallback(
    (answer: number, responseTime: number) => {
      if (!currentQuestion || hasAnswered) return;

      selectAnswer(answer);
      setHasAnswered(true);

      socketRef.current?.emit('answer:submit', {
        questionId: currentQuestion.id,
        answer,
        responseTime,
      });
    },
    [currentQuestion, hasAnswered, selectAnswer, setHasAnswered]
  );

  // Chat & Emoji actions
  const sendMessage = useCallback((message: string) => {
    socketRef.current?.emit('chat:send', { message });
  }, []);

  const sendEmoji = useCallback((emoji: string) => {
    socketRef.current?.emit('chat:emoji', { emoji });
  }, []);

  // Power-up actions
  const usePowerUp = useCallback((type: 'freeze' | 'fifty_fifty' | 'skip') => {
    socketRef.current?.emit('powerup:use', { type });
  }, []);

  return {
    // State
    socket: socketRef.current,
    isConnected,
    isConnecting,
    room,
    currentQuestion,
    leaderboard,
    gameResults,
    countdown,
    selectedAnswer,
    hasAnswered,
    timeRemaining,

    // Actions
    connect,
    disconnect,
    createRoom,
    joinRoom,
    leaveRoom,
    toggleReady,
    startGame,
    submitAnswer,
    sendMessage,
    sendEmoji,
    usePowerUp,
  };
}
