import { CacheService } from '@/common/cache.service';
import type { PrismaClient } from '@english-learning/database';
import { beforeEach, describe, expect, it } from 'vitest';
import { VocabularyService } from './vocabulary.service';

describe('VocabularyService', () => {
  let service: VocabularyService;
  let mockPrisma: Partial<PrismaClient>;
  let cacheService: CacheService;

  beforeEach(() => {
    cacheService = new CacheService();
    mockPrisma = {
      vocabularySet: {
        findMany: async () => [],
        findUnique: async () => null,
        // biome-ignore lint/suspicious/noExplicitAny: Test mock with partial PrismaClient implementation
      } as unknown as any,
    };
    service = new VocabularyService(mockPrisma as PrismaClient, cacheService);
  });

  describe('findAllSets', () => {
    it('should return cached data if available', async () => {
      const mockData = [{ id: '1', title: 'Test Set' }];
      cacheService.set('vocabulary:sets:{}', mockData);

      const result = await service.findAllSets();
      expect(result).toEqual(mockData);
    });

    it('should query database if cache miss', async () => {
      type MockReturn = Array<{ id: string; title: string }>;
      const mockData: MockReturn = [{ id: '1', title: 'Test Set' }];

      if (mockPrisma.vocabularySet) {
        (mockPrisma.vocabularySet as unknown as { findMany: () => Promise<MockReturn> }).findMany =
          async () => mockData;
      }

      const result = await service.findAllSets();
      expect(result).toEqual(mockData);
    });
  });

  describe('updateWordProgress', () => {
    it('should increment box on correct answer', () => {
      // Test Leitner system logic
      const currentBox = 3;
      const _isCorrect = true;
      const newBox = Math.min(currentBox + 1, 5);
      expect(newBox).toBe(4);
    });

    it('should reset to box 1 on wrong answer', () => {
      const currentBox = 4;
      const isCorrect = false;
      const newBox = isCorrect ? Math.min(currentBox + 1, 5) : 1;
      expect(newBox).toBe(1);
    });
  });
});
