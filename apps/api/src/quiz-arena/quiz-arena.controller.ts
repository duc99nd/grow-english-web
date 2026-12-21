import { PrismaClient } from '@english-learning/database';
import { Controller, Get, Inject, Query, Req } from '@nestjs/common';
import { Public } from '../common/decorators/public.decorator';
import { RoomManagerService } from './services/room-manager.service';

interface AuthRequest {
  user?: { id: string };
}

@Controller('quiz-arena')
export class QuizArenaController {
  constructor(
    private readonly roomManager: RoomManagerService,
    @Inject(PrismaClient) private readonly prisma: PrismaClient
  ) {}

  /**
   * Get list of public waiting rooms
   */
  @Public()
  @Get('rooms')
  async getPublicRooms(@Query('limit') limit?: string) {
    const rooms = await this.roomManager.getWaitingRooms(
      limit ? Math.min(Number.parseInt(limit, 10), 50) : 20
    );

    return {
      rooms: rooms.map((room) => ({
        id: room.id,
        code: room.code,
        name: room.name,
        hostId: room.hostId,
        playerCount: room.participants.length,
        maxPlayers: room.maxPlayers,
        questionCount: room.questionCount,
        timePerQuestion: room.timePerQuestion,
        category: room.category,
        difficulty: room.difficulty,
        status: room.status,
        createdAt: room.createdAt,
      })),
      total: rooms.length,
    };
  }

  /**
   * Get match history for authenticated user
   */
  @Get('history')
  async getMatchHistory(
    @Req() req: AuthRequest,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string
  ) {
    const userId = req.user?.id;
    if (!userId) {
      return { matches: [], total: 0 };
    }

    const take = limit ? Math.min(Number.parseInt(limit, 10), 50) : 20;
    const skip = offset ? Number.parseInt(offset, 10) : 0;

    // Get match history using correct schema fields
    const history = await this.prisma.quizMatchHistory.findMany({
      where: { userId },
      orderBy: { playedAt: 'desc' },
      take,
      skip,
    });

    const total = await this.prisma.quizMatchHistory.count({
      where: { userId },
    });

    return {
      matches: history.map((match) => ({
        id: match.id,
        roomId: match.roomId,
        score: match.score,
        rank: match.rank,
        correct: match.correct,
        total: match.total,
        xpEarned: match.xpEarned,
        seedsEarned: match.seedsEarned,
        playedAt: match.playedAt,
      })),
      total,
    };
  }

  /**
   * Get user stats for Quiz Arena
   */
  @Get('stats')
  async getStats(@Req() req: AuthRequest) {
    const userId = req.user?.id;
    if (!userId) {
      return { matches: 0, wins: 0, topThree: 0, winRate: 0 };
    }

    // Count total matches
    const totalMatches = await this.prisma.quizMatchHistory.count({
      where: { userId },
    });

    // Count wins (rank === 1)
    const wins = await this.prisma.quizMatchHistory.count({
      where: { userId, rank: 1 },
    });

    // Count top 3 finishes
    const topThree = await this.prisma.quizMatchHistory.count({
      where: { userId, rank: { lte: 3 } },
    });

    return {
      matches: totalMatches,
      wins,
      topThree,
      winRate: totalMatches > 0 ? Math.round((wins / totalMatches) * 100) : 0,
    };
  }
}
