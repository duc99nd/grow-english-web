import { PrismaClient } from '@english-learning/database';
import { Inject, Injectable, Logger } from '@nestjs/common';
import type { GameResult as GameResultModel, GameType, LeaderboardPeriod } from '@prisma/client';

interface SubmitGameResultDto {
  gameType: GameType;
  score: number;
  timeSpent: number;
  accuracy?: number;
  streak?: number;
  wordCount: number;
  correctCount: number;
  wrongCount: number;
  difficulty?: string;
  setId?: string;
  categorySlug?: string;
}

interface LeaderboardQueryOptions {
  period: LeaderboardPeriod;
  limit?: number;
  offset?: number;
}

@Injectable()
export class GamesService {
  private readonly logger = new Logger(GamesService.name);

  constructor(@Inject(PrismaClient) private readonly prisma: PrismaClient) {}

  /**
   * Submit a game result and update leaderboard
   */
  async submitGameResult(userId: string, data: SubmitGameResultDto) {
    this.logger.log(`Submitting game result for user ${userId}: ${data.gameType}`);

    // 1. Create game result
    const gameResult = await this.prisma.gameResult.create({
      data: {
        userId,
        gameType: data.gameType,
        score: data.score,
        timeSpent: data.timeSpent,
        accuracy: data.accuracy,
        streak: data.streak ?? 0,
        wordCount: data.wordCount,
        correctCount: data.correctCount,
        wrongCount: data.wrongCount,
        difficulty: data.difficulty as GameResultModel['difficulty'],
        setId: data.setId,
        categorySlug: data.categorySlug,
      },
    });

    // 2. Update user's seeds (earn based on score)
    const seedsEarned = this.calculateSeedsEarned(data.score, data.accuracy ?? 0);
    const xpEarned = this.calculateXpEarned(data.score, data.correctCount);

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        seeds: { increment: seedsEarned },
        totalXP: { increment: xpEarned },
      },
    });

    // 3. Record seed transaction
    if (seedsEarned > 0) {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: { seeds: true },
      });

      await this.prisma.seedTransaction.create({
        data: {
          userId,
          amount: seedsEarned,
          type: 'EARN_GAME',
          reason: `Earned from ${data.gameType} game`,
          referenceType: 'game_result',
          referenceId: gameResult.id,
          balanceAfter: user?.seeds ?? 0,
        },
      });
    }

    // 4. Update leaderboard entries
    await this.updateLeaderboard(userId, data.score);

    return {
      gameResult,
      rewards: {
        seeds: seedsEarned,
        xp: xpEarned,
      },
    };
  }

  /**
   * Calculate seeds earned based on score and accuracy
   */
  private calculateSeedsEarned(score: number, accuracy: number): number {
    // Base: 1 seed per 10 points
    let seeds = Math.floor(score / 10);

    // Accuracy bonus: +50% if accuracy >= 90%
    if (accuracy >= 90) {
      seeds = Math.floor(seeds * 1.5);
    } else if (accuracy >= 70) {
      seeds = Math.floor(seeds * 1.2);
    }

    return seeds;
  }

  /**
   * Calculate XP earned
   */
  private calculateXpEarned(score: number, correctCount: number): number {
    // Base: 5 XP per correct answer + score/5
    return correctCount * 5 + Math.floor(score / 5);
  }

  /**
   * Update leaderboard entries for all periods
   */
  private async updateLeaderboard(userId: string, score: number) {
    const now = new Date();
    const periods: LeaderboardPeriod[] = ['DAILY', 'WEEKLY', 'MONTHLY', 'ALL_TIME'];

    for (const period of periods) {
      const { start, end } = this.getPeriodBounds(period, now);

      await this.prisma.leaderboardEntry.upsert({
        where: {
          userId_period_periodStart: {
            userId,
            period,
            periodStart: start,
          },
        },
        update: {
          rawScore: { increment: score },
          decayedScore: { increment: score }, // Will be decayed by cron
          gamesPlayed: { increment: 1 },
          lastGameAt: now,
        },
        create: {
          userId,
          period,
          periodStart: start,
          periodEnd: end,
          rawScore: score,
          decayedScore: score,
          gamesPlayed: 1,
          lastGameAt: now,
        },
      });
    }
  }

  /**
   * Get period start and end dates
   */
  private getPeriodBounds(period: LeaderboardPeriod, now: Date): { start: Date; end: Date } {
    const start = new Date(now);
    const end = new Date(now);

    switch (period) {
      case 'DAILY':
        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 59, 999);
        break;
      case 'WEEKLY':
        start.setDate(start.getDate() - start.getDay()); // Sunday
        start.setHours(0, 0, 0, 0);
        end.setDate(start.getDate() + 6);
        end.setHours(23, 59, 59, 999);
        break;
      case 'MONTHLY':
        start.setDate(1);
        start.setHours(0, 0, 0, 0);
        end.setMonth(end.getMonth() + 1, 0); // Last day of month
        end.setHours(23, 59, 59, 999);
        break;
      case 'ALL_TIME':
        start.setFullYear(2020, 0, 1);
        end.setFullYear(2099, 11, 31);
        break;
    }

    return { start, end };
  }

  /**
   * Get leaderboard rankings
   */
  async getLeaderboard(options: LeaderboardQueryOptions) {
    const { period, limit = 50, offset = 0 } = options;
    const now = new Date();
    const { start } = this.getPeriodBounds(period, now);

    const entries = await this.prisma.leaderboardEntry.findMany({
      where: {
        period,
        periodStart: start,
      },
      orderBy: { decayedScore: 'desc' },
      take: limit,
      skip: offset,
      select: {
        id: true,
        userId: true,
        rawScore: true,
        decayedScore: true,
        gamesPlayed: true,
        avgAccuracy: true,
        bestStreak: true,
        lastGameAt: true,
      },
    });

    // Fetch user info separately
    const userIds = entries.map((e) => e.userId);
    const users = await this.prisma.user.findMany({
      where: { id: { in: userIds } },
      select: { id: true, name: true, image: true },
    });

    const userMap = new Map(users.map((u) => [u.id, u]));

    return entries.map((entry, index) => ({
      rank: offset + index + 1,
      ...entry,
      user: userMap.get(entry.userId) || { id: entry.userId, name: 'Unknown', image: null },
    }));
  }

  /**
   * Get user's rank in a specific period
   */
  async getUserRank(userId: string, period: LeaderboardPeriod) {
    const now = new Date();
    const { start } = this.getPeriodBounds(period, now);

    const userEntry = await this.prisma.leaderboardEntry.findUnique({
      where: {
        userId_period_periodStart: {
          userId,
          period,
          periodStart: start,
        },
      },
    });

    if (!userEntry) {
      return { rank: null, entry: null };
    }

    // Count users with higher score
    const higherCount = await this.prisma.leaderboardEntry.count({
      where: {
        period,
        periodStart: start,
        decayedScore: { gt: userEntry.decayedScore },
      },
    });

    return {
      rank: higherCount + 1,
      entry: userEntry,
    };
  }

  /**
   * Get user's game history
   */
  async getUserGameHistory(userId: string, limit = 20) {
    return this.prisma.gameResult.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  /**
   * Get user's game stats
   */
  async getUserGameStats(userId: string) {
    const stats = await this.prisma.gameResult.aggregate({
      where: { userId },
      _count: true,
      _sum: {
        score: true,
        correctCount: true,
        wrongCount: true,
        timeSpent: true,
      },
      _avg: {
        accuracy: true,
        score: true,
      },
      _max: {
        streak: true,
        score: true,
      },
    });

    return {
      totalGames: stats._count,
      totalScore: stats._sum.score ?? 0,
      totalCorrect: stats._sum.correctCount ?? 0,
      totalWrong: stats._sum.wrongCount ?? 0,
      totalTimeSpent: stats._sum.timeSpent ?? 0,
      avgAccuracy: stats._avg.accuracy ?? 0,
      avgScore: stats._avg.score ?? 0,
      bestStreak: stats._max.streak ?? 0,
      highestScore: stats._max.score ?? 0,
    };
  }
}
