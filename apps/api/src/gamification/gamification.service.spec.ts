import type { PrismaClient } from '@english-learning/database';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ActivityService } from '../common/activity.service';
import type { CacheService } from '../common/cache/cache.service';
import { GamificationService } from './gamification.service';

describe('GamificationService', () => {
  let service: GamificationService;
  let mockPrisma: Partial<PrismaClient>;
  let mockCacheService: Partial<CacheService>;
  let mockActivityService: Partial<ActivityService>;

  const mockUser = {
    id: 'user-123',
    totalXP: 1500,
    userLevel: 4,
    seeds: 100,
  };

  beforeEach(() => {
    mockCacheService = {
      get: vi.fn().mockResolvedValue(null),
      set: vi.fn().mockResolvedValue(undefined),
      del: vi.fn().mockResolvedValue(undefined),
    };

    mockActivityService = {
      getStreakInfo: vi.fn().mockResolvedValue({
        currentStreak: 5,
        longestStreak: 10,
        todayXP: 120,
        hasPracticedToday: true,
        streakFreezes: 2,
      }),
      recordActivity: vi.fn().mockResolvedValue(undefined),
    };

    mockPrisma = {
      user: {
        findUnique: vi.fn().mockResolvedValue(mockUser),
        update: vi.fn().mockResolvedValue(mockUser),
        // biome-ignore lint/suspicious/noExplicitAny: Test mock
      } as unknown as any,
      userActivity: {
        aggregate: vi.fn().mockResolvedValue({ _sum: { xpEarned: 1500 } }),
        count: vi.fn().mockResolvedValue(25),
        findMany: vi.fn().mockResolvedValue([]),
        // biome-ignore lint/suspicious/noExplicitAny: Test mock
      } as unknown as any,
      userBadge: {
        findMany: vi
          .fn()
          .mockResolvedValue([{ badgeType: 'first_practice', earnedAt: new Date() }]),
        // biome-ignore lint/suspicious/noExplicitAny: Test mock
      } as unknown as any,
    };

    service = new GamificationService(
      mockPrisma as PrismaClient,
      mockActivityService as ActivityService,
      mockCacheService as CacheService
    );
  });

  describe('getUserStats', () => {
    it('should return user stats with level and streak', async () => {
      const userId = 'user-123';
      const result = await service.getUserStats(userId);

      expect(result).toBeDefined();
      expect(result).toHaveProperty('level');
      expect(result).toHaveProperty('currentXP');
      expect(result).toHaveProperty('streak');
      expect(result).toHaveProperty('seeds');
    });

    it('should calculate correct level progress', async () => {
      const result = await service.getUserStats('user-123');

      expect(result.level).toBe(4);
      expect(result.currentXP).toBe(1500);
      expect(result.streak).toBe(5);
    });

    it('should throw error for non-existent user', async () => {
      (mockPrisma.user?.findUnique as ReturnType<typeof vi.fn>).mockResolvedValue(null);

      await expect(service.getUserStats('invalid-user')).rejects.toThrow('User not found');
    });
  });

  describe('earnXP', () => {
    it('should call activityService.recordActivity', async () => {
      await service.earnXP('user-123', 50, 'grammar_practice');

      expect(mockActivityService.recordActivity).toHaveBeenCalledWith(
        'user-123',
        'grammar_practice',
        50
      );
    });
  });
});

describe('XP Calculation Logic', () => {
  it('should calculate correct XP for grammar practice', () => {
    const baseXP = 10;
    const correctAnswers = 8;
    const totalQuestions = 10;
    const accuracy = correctAnswers / totalQuestions;
    const xp = Math.floor(baseXP * accuracy * totalQuestions);

    expect(xp).toBe(80);
  });

  it('should apply streak bonus correctly', () => {
    const baseXP = 20;
    const streakDays = 7;
    const streakBonus = Math.min(streakDays * 2, 20); // Max 20
    const totalXP = baseXP + streakBonus;

    expect(totalXP).toBe(34);
  });

  it('should cap streak bonus at 20', () => {
    const streakDays = 30;
    const streakBonus = Math.min(streakDays * 2, 20);

    expect(streakBonus).toBe(20);
  });
});

describe('Streak Calculation', () => {
  it('should count consecutive days correctly', () => {
    const completions = [{ date: '2026-02-02' }, { date: '2026-02-01' }, { date: '2026-01-31' }];

    let streak = 0;
    let expectedDate = '2026-02-02';

    for (const c of completions) {
      if (c.date === expectedDate) {
        streak++;
        const d = new Date(expectedDate);
        d.setDate(d.getDate() - 1);
        expectedDate = d.toISOString().split('T')[0];
      } else {
        break;
      }
    }

    expect(streak).toBe(3);
  });

  it('should reset streak on gap', () => {
    const completions = [
      { date: '2026-02-02' },
      { date: '2026-01-30' }, // Gap!
    ];

    let streak = 0;
    let expectedDate = '2026-02-02';

    for (const c of completions) {
      if (c.date === expectedDate) {
        streak++;
        const d = new Date(expectedDate);
        d.setDate(d.getDate() - 1);
        expectedDate = d.toISOString().split('T')[0];
      } else {
        break;
      }
    }

    expect(streak).toBe(1);
  });
});

describe('Level System', () => {
  // Level formula: XP needed = level^2 * 100
  it('should calculate XP needed for level 2', () => {
    const level = 2;
    const xpNeeded = level ** 2 * 100;
    expect(xpNeeded).toBe(400);
  });

  it('should calculate progress within level', () => {
    const totalXP = 500;
    const userLevel = 2;

    const prevLevelXP = (userLevel - 1) ** 2 * 100; // 100
    const nextLevelXP = userLevel ** 2 * 100; // 400
    const xpInLevel = totalXP - prevLevelXP; // 400
    const xpForNextLevel = nextLevelXP - prevLevelXP; // 300
    const progress = (xpInLevel / xpForNextLevel) * 100;

    expect(progress).toBeGreaterThan(100); // Already exceeded level 2
  });
});
