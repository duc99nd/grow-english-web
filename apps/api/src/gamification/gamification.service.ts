import { PrismaClient } from '@english-learning/database';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { ActivityService } from '../common/activity.service';
import { CacheService } from '../common/cache/cache.service';

@Injectable()
export class GamificationService {
  private readonly logger = new Logger(GamificationService.name);

  constructor(
    @Inject(PrismaClient) private readonly prisma: PrismaClient,
    @Inject(ActivityService) private readonly activityService: ActivityService,
    private readonly cacheService: CacheService
  ) {}

  async getUserStats(userId: string) {
    const status = await this.activityService.getStreakInfo(userId);
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        totalXP: true,
        userLevel: true,
        seeds: true,
        lastStreakFreezeUsed: true,
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Calculate next level XP using formula: Level^2 * 100
    const nextLevelXP = user.userLevel ** 2 * 100;
    const prevLevelXP = user.userLevel === 1 ? 0 : (user.userLevel - 1) ** 2 * 100;
    const xpInLevel = Math.max(0, user.totalXP - prevLevelXP);
    const xpForNextLevel = nextLevelXP - prevLevelXP;
    const progress = Math.min(100, Math.max(0, (xpInLevel / xpForNextLevel) * 100));

    // Check if streak freeze was used today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const isStreakFrozen = user.lastStreakFreezeUsed !== null && user.lastStreakFreezeUsed >= today;

    return {
      level: user.userLevel,
      currentXP: user.totalXP,
      nextLevelXP,
      progress: Math.round(progress),
      streak: status.currentStreak,
      longestStreak: status.longestStreak,
      isStreakFrozen,
      streakFreezes: status.streakFreezes,
      seeds: user.seeds,
      todayXP: status.todayXP,
      hasPracticedToday: status.hasPracticedToday,
    };
  }

  async earnXP(userId: string, amount: number, activityType: string) {
    // biome-ignore lint/suspicious/noExplicitAny: activityType comes as string from API, ActivityService expects ActivityType enum - cast needed for dynamic activity registration
    return this.activityService.recordActivity(userId, activityType as any, amount);
  }

  async getUserBadges(userId: string) {
    const badges = await this.prisma.userBadge.findMany({
      where: { userId },
      orderBy: { earnedAt: 'desc' },
    });

    return badges;
  }

  async getActivityCalendar(userId: string, days = 365) {
    return this.activityService.getActivityCalendar(userId, days);
  }

  async useStreakFreeze(userId: string) {
    return this.activityService.useStreakFreeze(userId);
  }

  async dailyCheckIn(userId: string) {
    // Check if already checked in today
    const hasPracticed = await this.activityService.hasPracticedToday(userId);

    if (hasPracticed) {
      return { alreadyCheckedIn: true, xpEarned: 0 };
    }

    await this.earnXP(userId, 10, 'DAILY_CHECK_IN');
    return { alreadyCheckedIn: false, xpEarned: 10 };
  }
}
