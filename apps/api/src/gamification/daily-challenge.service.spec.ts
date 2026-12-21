import type { PrismaClient } from '@english-learning/database';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CacheService } from '../common/cache/cache.service';
import { DailyChallengeService } from './daily-challenge.service';

describe('DailyChallengeService', () => {
  let service: DailyChallengeService;
  let mockPrisma: Partial<PrismaClient>;
  let mockCacheService: CacheService;

  const mockWord = {
    id: 'word-1',
    definition: 'A greeting',
    example: 'Hello, how are you?',
    translation: 'Xin chào',
    entry: {
      word: 'Hello',
      pronunciation: '/həˈloʊ/',
    },
  };

  beforeEach(() => {
    mockCacheService = {
      get: vi.fn().mockResolvedValue(null),
      set: vi.fn().mockResolvedValue(undefined),
      del: vi.fn().mockResolvedValue(undefined),
    } as unknown as CacheService;

    mockPrisma = {
      vocabularySetItem: {
        count: vi.fn().mockResolvedValue(100),
        findFirst: vi.fn().mockResolvedValue(mockWord),
        findMany: vi
          .fn()
          .mockResolvedValue([
            { translation: 'Tạm biệt' },
            { translation: 'Cảm ơn' },
            { translation: 'Xin lỗi' },
          ]),
        // biome-ignore lint/suspicious/noExplicitAny: Test mock
      } as unknown as any,
      dailyChallengeCompletion: {
        findUnique: vi.fn().mockResolvedValue(null),
        findMany: vi.fn().mockResolvedValue([]),
        create: vi.fn().mockResolvedValue({ id: 'completion-1' }),
        // biome-ignore lint/suspicious/noExplicitAny: Test mock
      } as unknown as any,
      userActivity: {
        create: vi.fn().mockResolvedValue({ id: 'activity-1' }),
        // biome-ignore lint/suspicious/noExplicitAny: Test mock
      } as unknown as any,
    };

    service = new DailyChallengeService(mockPrisma as PrismaClient, mockCacheService);
  });

  describe('getDailyChallenge', () => {
    it('should return a daily challenge with word and quiz', async () => {
      const userId = 'user-123';
      const result = await service.getDailyChallenge(userId);

      expect(result).toBeDefined();
      expect(result.word).toBeDefined();
      expect(result.quiz).toBeDefined();
      expect(result.quiz.options).toHaveLength(4);
      expect(result.completed).toBe(false);
    });

    it('should use cached word if available', async () => {
      const cachedWord = {
        id: 'cached-1',
        word: 'Cached',
        definition: 'From cache',
        translation: 'Bộ nhớ đệm',
      };

      (mockCacheService.get as ReturnType<typeof vi.fn>).mockResolvedValue(cachedWord);

      const result = await service.getDailyChallenge('user-123');
      expect(result.word.id).toBe('cached-1');
    });

    it('should mark as completed if user already finished today', async () => {
      (
        mockPrisma.dailyChallengeCompletion?.findUnique as ReturnType<typeof vi.fn>
      ).mockResolvedValue({ id: 'done', correct: true });

      const result = await service.getDailyChallenge('user-123');
      expect(result.completed).toBe(true);
    });
  });

  describe('completeDailyChallenge', () => {
    it('should award XP on correct answer', async () => {
      // Setup: not completed yet
      (
        mockPrisma.dailyChallengeCompletion?.findUnique as ReturnType<typeof vi.fn>
      ).mockResolvedValue(null);

      const result = await service.completeDailyChallenge('user-123', 0);

      expect(result.success).toBe(true);
      expect(result.xpEarned).toBeGreaterThan(0);
      expect(mockPrisma.userActivity?.create).toHaveBeenCalled();
    });

    it('should not allow completing twice', async () => {
      // First call returns null (not completed)
      (
        mockPrisma.dailyChallengeCompletion?.findUnique as ReturnType<typeof vi.fn>
      ).mockResolvedValueOnce(null);

      await service.completeDailyChallenge('user-123', 0);

      // Second call returns completion
      (
        mockPrisma.dailyChallengeCompletion?.findUnique as ReturnType<typeof vi.fn>
      ).mockResolvedValue({ id: 'done' });

      const result = await service.completeDailyChallenge('user-123', 0);
      expect(result.success).toBe(false);
    });
  });
});

describe('Quiz Generation Logic', () => {
  it('should always have 4 options', () => {
    const correctAnswer = 'Xin chào';
    const wrongAnswers = ['Tạm biệt', 'Cảm ơn', 'Xin lỗi'];
    const options = [correctAnswer, ...wrongAnswers];

    expect(options).toHaveLength(4);
  });

  it('should include correct answer in shuffled options', () => {
    const correctAnswer = 'Xin chào';
    const options = ['Xin chào', 'Tạm biệt', 'Cảm ơn', 'Xin lỗi'];
    const shuffled = [...options].sort(() => Math.random() - 0.5);

    expect(shuffled).toContain(correctAnswer);
  });

  it('should find correct index after shuffle', () => {
    const correctAnswer = 'Xin chào';
    const options = ['Tạm biệt', 'Xin chào', 'Cảm ơn', 'Xin lỗi'];
    const correctIndex = options.indexOf(correctAnswer);

    expect(correctIndex).toBe(1);
  });
});

describe('Date String Functions', () => {
  it('should generate YYYY-MM-DD format', () => {
    const date = new Date('2026-02-02T10:30:00Z');
    const dateString = date.toISOString().split('T')[0];

    expect(dateString).toBe('2026-02-02');
  });

  it('should get previous date correctly', () => {
    const currentDate = '2026-02-02';
    const d = new Date(currentDate);
    d.setDate(d.getDate() - 1);
    const previousDate = d.toISOString().split('T')[0];

    expect(previousDate).toBe('2026-02-01');
  });

  it('should handle month boundary', () => {
    const currentDate = '2026-02-01';
    const d = new Date(currentDate);
    d.setDate(d.getDate() - 1);
    const previousDate = d.toISOString().split('T')[0];

    expect(previousDate).toBe('2026-01-31');
  });
});
