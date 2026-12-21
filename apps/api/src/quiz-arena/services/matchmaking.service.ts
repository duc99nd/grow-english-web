import { PrismaClient } from '@english-learning/database';
import { Inject, Injectable, Logger } from '@nestjs/common';

interface QueuedPlayer {
  odId: string;
  socketId: string;
  userId: string;
  nickname: string;
  joinedAt: Date;
}

@Injectable()
export class MatchmakingService {
  private readonly logger = new Logger(MatchmakingService.name);
  private readonly matchQueue: QueuedPlayer[] = [];
  private readonly MIN_PLAYERS = 2;
  private readonly MAX_PLAYERS = 4;
  private readonly MATCH_TIMEOUT_MS = 30000; // 30 seconds

  constructor(@Inject(PrismaClient) private readonly prisma: PrismaClient) {}

  /**
   * Add player to matchmaking queue
   */
  addToQueue(socketId: string, userId: string, nickname: string): void {
    // Remove if already in queue
    this.removeFromQueue(socketId);

    const player: QueuedPlayer = {
      odId: `${Date.now()}-${socketId}`,
      socketId,
      userId,
      nickname,
      joinedAt: new Date(),
    };

    this.matchQueue.push(player);
    this.logger.log(`Player ${nickname} joined queue. Queue size: ${this.matchQueue.length}`);
  }

  /**
   * Remove player from queue
   */
  removeFromQueue(socketId: string): boolean {
    const index = this.matchQueue.findIndex((p) => p.socketId === socketId);
    if (index !== -1) {
      const removed = this.matchQueue.splice(index, 1)[0];
      this.logger.log(
        `Player ${removed.nickname} left queue. Queue size: ${this.matchQueue.length}`
      );
      return true;
    }
    return false;
  }

  /**
   * Check if enough players for a match
   */
  canFormMatch(): boolean {
    return this.matchQueue.length >= this.MIN_PLAYERS;
  }

  /**
   * Get players for a match (removes them from queue)
   */
  getMatchPlayers(): QueuedPlayer[] {
    if (!this.canFormMatch()) {
      return [];
    }

    // Get up to MAX_PLAYERS, prioritizing players who waited longest
    const players = this.matchQueue.splice(0, this.MAX_PLAYERS);
    this.logger.log(
      `Formed match with ${players.length} players. Remaining in queue: ${this.matchQueue.length}`
    );
    return players;
  }

  /**
   * Get current queue size
   */
  getQueueSize(): number {
    return this.matchQueue.length;
  }

  /**
   * Get player's position in queue
   */
  getQueuePosition(socketId: string): number {
    return this.matchQueue.findIndex((p) => p.socketId === socketId) + 1;
  }

  /**
   * Clean up stale queue entries
   */
  cleanupStaleEntries(): number {
    const now = Date.now();
    const staleThreshold = now - this.MATCH_TIMEOUT_MS;

    const staleIndices: number[] = [];
    this.matchQueue.forEach((player, index) => {
      if (player.joinedAt.getTime() < staleThreshold) {
        staleIndices.push(index);
      }
    });

    // Remove from end to start to maintain indices
    let removed = 0;
    for (let i = staleIndices.length - 1; i >= 0; i--) {
      this.matchQueue.splice(staleIndices[i], 1);
      removed++;
    }

    if (removed > 0) {
      this.logger.log(`Cleaned up ${removed} stale queue entries`);
    }

    return removed;
  }

  /**
   * Create a quick match room
   */
  async createQuickMatchRoom(players: QueuedPlayer[]): Promise<string> {
    // Generate unique code
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    // Create room with first player as host
    const host = players[0];
    const room = await this.prisma.quizRoom.create({
      data: {
        code,
        name: `Quick Match ${code}`,
        hostId: host.userId,
        questionCount: 10,
        timePerQuestion: 15,
        maxPlayers: this.MAX_PLAYERS,
        status: 'WAITING',
      },
    });

    // Add all players as participants
    await this.prisma.quizParticipant.createMany({
      data: players.map((player, index) => ({
        roomId: room.id,
        odId: `qm-${room.id}-${player.odId}`,
        odName: `quick-match-${room.code}`,
        odPlatform: 'web',
        userId: player.userId,
        nickname: player.nickname,
        isReady: true, // Auto-ready in quick match
        score: 0,
        streak: 0,
        joinOrder: index + 1,
      })),
    });

    this.logger.log(`Created quick match room ${code} with ${players.length} players`);

    return room.id;
  }
}
