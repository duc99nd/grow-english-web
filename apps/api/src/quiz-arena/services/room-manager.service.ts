import { PrismaClient, type QuizRoomStatus } from '@english-learning/database';
import { Inject, Injectable, Logger } from '@nestjs/common';

@Injectable()
export class RoomManagerService {
  private readonly logger = new Logger(RoomManagerService.name);

  constructor(@Inject(PrismaClient) private readonly prisma: PrismaClient) {}

  /**
   * Generate a unique 6-character room code
   */
  private generateRoomCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Excludes confusing chars
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  /**
   * Create a new quiz room
   */
  async createRoom(
    hostId: string,
    name: string,
    settings?: {
      questionCount?: number;
      timePerQuestion?: number;
      category?: string;
      difficulty?: string;
      maxPlayers?: number;
    }
  ) {
    // Generate unique code
    let code: string;
    let attempts = 0;
    do {
      code = this.generateRoomCode();
      const existing = await this.prisma.quizRoom.findUnique({ where: { code } });
      if (!existing) break;
      attempts++;
    } while (attempts < 10);

    if (attempts >= 10) {
      throw new Error('Failed to generate unique room code');
    }

    const room = await this.prisma.quizRoom.create({
      data: {
        code,
        name,
        hostId,
        questionCount: settings?.questionCount ?? 10,
        timePerQuestion: settings?.timePerQuestion ?? 15,
        category: settings?.category,
        difficulty: settings?.difficulty,
        maxPlayers: settings?.maxPlayers ?? 8,
      },
      include: { participants: true },
    });

    this.logger.log(`Room created: ${room.code} by host ${hostId}`);
    return room;
  }

  /**
   * Find room by code
   */
  async findByCode(code: string) {
    return this.prisma.quizRoom.findUnique({
      where: { code: code.toUpperCase() },
      include: {
        participants: {
          orderBy: { score: 'desc' },
        },
      },
    });
  }

  /**
   * Find room by ID
   */
  async findById(id: string) {
    return this.prisma.quizRoom.findUnique({
      where: { id },
      include: {
        participants: {
          orderBy: { score: 'desc' },
        },
        questions: {
          orderBy: { questionIndex: 'asc' },
        },
      },
    });
  }

  /**
   * Get room (alias for findById)
   */
  async getRoom(id: string) {
    return this.findById(id);
  }

  /**
   * Add participant to room
   */
  async addParticipant(
    roomId: string,
    userId: string,
    nickname: string,
    avatar?: string,
    isHost = false
  ) {
    const room = await this.findById(roomId);
    if (!room) throw new Error('Room not found');
    if (room.status !== 'WAITING') throw new Error('Room is not accepting players');
    if (room.participants.length >= room.maxPlayers) throw new Error('Room is full');

    // Check if user already in room
    const existing = room.participants.find((p) => p.userId === userId);
    if (existing) return existing;

    const participant = await this.prisma.quizParticipant.create({
      data: {
        roomId,
        userId,
        nickname,
        avatar,
        isHost,
      },
    });

    this.logger.log(`Player ${nickname} joined room ${room.code}`);
    return participant;
  }

  /**
   * Remove participant from room
   */
  async removeParticipant(roomId: string, userId: string) {
    const participant = await this.prisma.quizParticipant.findFirst({
      where: { roomId, userId },
    });

    if (participant) {
      await this.prisma.quizParticipant.delete({
        where: { id: participant.id },
      });
      this.logger.log(`Player ${participant.nickname} left room`);
    }

    return participant;
  }

  /**
   * Toggle player ready status
   */
  async toggleReady(roomId: string, userId: string) {
    const participant = await this.prisma.quizParticipant.findFirst({
      where: { roomId, userId },
    });

    if (!participant) throw new Error('Participant not found');

    return this.prisma.quizParticipant.update({
      where: { id: participant.id },
      data: { isReady: !participant.isReady },
    });
  }

  /**
   * Update room status
   */
  async updateStatus(roomId: string, status: QuizRoomStatus) {
    return this.prisma.quizRoom.update({
      where: { id: roomId },
      data: {
        status,
        ...(status === 'IN_PROGRESS' && { startedAt: new Date() }),
        ...(status === 'FINISHED' && { endedAt: new Date() }),
      },
      include: { participants: true },
    });
  }

  /**
   * Get all waiting rooms (for lobby browser)
   */
  async getWaitingRooms(limit = 20) {
    return this.prisma.quizRoom.findMany({
      where: { status: 'WAITING' },
      include: {
        participants: {
          select: { id: true, nickname: true, avatar: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  /**
   * Clean up old rooms
   */
  async cleanupOldRooms() {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

    const deleted = await this.prisma.quizRoom.deleteMany({
      where: {
        OR: [
          { status: 'WAITING', createdAt: { lt: oneHourAgo } },
          { status: 'FINISHED', endedAt: { lt: oneHourAgo } },
          { status: 'CANCELLED' },
        ],
      },
    });

    if (deleted.count > 0) {
      this.logger.log(`Cleaned up ${deleted.count} old rooms`);
    }

    return deleted.count;
  }
}
