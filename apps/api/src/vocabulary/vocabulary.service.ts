import { ActivityService, ActivityType, XP_POINTS } from '@/common/activity.service';
import { CacheService } from '@/common/cache.service';
import { PrismaClient } from '@english-learning/database';
import type { Prisma } from '@english-learning/database';
import { Inject, Injectable } from '@nestjs/common';

@Injectable()
export class VocabularyService {
  constructor(
    @Inject(PrismaClient) private prisma: PrismaClient,
    @Inject(CacheService) private cacheService: CacheService,
    @Inject(ActivityService) private activityService: ActivityService
  ) {}

  async findAllSets(params?: {
    level?: string;
    category?: string;
    search?: string;
  }) {
    const cacheKey = `vocabulary:sets:${JSON.stringify(params || {})}`;
    const cached = await this.cacheService.get(cacheKey);

    if (cached) {
      return cached;
    }

    const where: Prisma.VocabularySetWhereInput = { published: true };

    if (params?.level) where.level = params.level as Prisma.EnumEnglishLevelFilter;
    // biome-ignore lint/suspicious/noExplicitAny: category from query params needs cast to Prisma enum filter
    if (params?.category) where.category = params.category as any;
    if (params?.search) {
      where.OR = [
        { title: { contains: params.search, mode: 'insensitive' } },
        { description: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const result = await this.prisma.vocabularySet.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { items: true } },
      },
    });

    this.cacheService.set(cacheKey, result);
    return result;
  }

  async findSetBySlug(slug: string) {
    const cacheKey = `vocabulary:set:${slug}`;
    const cached = this.cacheService.get(cacheKey);

    if (cached) {
      // biome-ignore lint/suspicious/noExplicitAny: cache service return type inference issue
      return cached as any;
    }

    const result = await this.prisma.vocabularySet.findUnique({
      where: { slug, published: true },
      include: {
        items: {
          orderBy: { order: 'asc' },
          include: {
            entry: true, // Join normalized word data
          },
        },
      },
    });

    if (result) {
      this.cacheService.set(cacheKey, result);
    }

    return result;
  }

  async getStats() {
    const [setsCount, wordsCount] = await Promise.all([
      this.prisma.vocabularySet.count({ where: { published: true } }),
      this.prisma.vocabularyEntry.count(),
    ]);
    return { sets: setsCount, words: wordsCount };
  }

  async getWordsForReview(userId: string) {
    const now = new Date();
    const progress = await this.prisma.userWordProgress.findMany({
      where: { userId, nextReviewAt: { lte: now } },
      include: { entry: true },
      orderBy: { nextReviewAt: 'asc' },
      take: 50,
    });
    return progress.map((p) => ({
      entryId: p.entryId,
      word: p.entry.word,
      level: p.entry.level,
      box: p.box,
      nextReviewAt: p.nextReviewAt,
    }));
  }

  async getReviewStats(userId: string) {
    const now = new Date();
    const [dueCount, total] = await Promise.all([
      this.prisma.userWordProgress.count({ where: { userId, nextReviewAt: { lte: now } } }),
      this.prisma.userWordProgress.count({ where: { userId } }),
    ]);
    return { dueCount, totalCount: total };
  }

  async getUserStats(userId: string) {
    const now = new Date();

    const [totalProgress, masteredCount, dueCount, learningPaths] = await Promise.all([
      this.prisma.userWordProgress.count({ where: { userId } }),
      this.prisma.userWordProgress.count({ where: { userId, box: { gte: 5 } } }),
      this.prisma.userWordProgress.count({ where: { userId, nextReviewAt: { lte: now } } }),
      this.prisma.userLearningPath.findMany({
        where: { userId },
        orderBy: { lastStudiedAt: 'desc' },
        take: 5,
        include: {
          set: { select: { id: true, title: true, slug: true } },
        },
      }),
    ]);

    return {
      totalWords: totalProgress,
      masteredWords: masteredCount,
      dueForReview: dueCount,
      recentPaths: learningPaths,
    };
  }

  // Phase 9: Word of the Day
  async getWordOfTheDay() {
    // Get a random word based on today's date (consistent for the day)
    const today = new Date();
    const seed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();

    const totalWords = await this.prisma.vocabularyEntry.count();
    if (totalWords === 0) return null;

    const randomIndex = seed % totalWords;

    const word = await this.prisma.vocabularyEntry.findFirst({
      skip: randomIndex,
      take: 1,
      include: {
        items: {
          take: 1,
          include: {
            set: { select: { id: true, title: true, slug: true } },
          },
        },
      },
    });

    if (!word) return null;

    const setItem = word.items[0];
    return {
      id: word.id,
      word: word.word,
      pronunciation: word.pronunciation,
      partOfSpeech: word.partOfSpeech,
      level: word.level,
      definition: setItem?.definition,
      example: setItem?.example,
      translation: setItem?.translation,
      set: setItem?.set,
    };
  }

  async createSet(data: Prisma.VocabularySetCreateInput) {
    return this.prisma.vocabularySet.create({ data });
  }

  async updateSet(id: string, data: Prisma.VocabularySetUpdateInput) {
    return this.prisma.vocabularySet.update({ where: { id }, data });
  }

  async deleteSet(id: string) {
    return this.prisma.vocabularySet.delete({ where: { id } });
  }

  // Leitner System Logic
  async updateWordProgress(userId: string, entryId: string, isCorrect: boolean) {
    // 1. Get current progress
    const progress = await this.prisma.userWordProgress.findUnique({
      where: { userId_entryId: { userId, entryId } },
    });

    const isNewWord = !progress;
    let box = progress?.box || 1;
    const previousBox = box;

    // 2. Calculate new box
    if (isCorrect) {
      box = Math.min(box + 1, 5); // Max box 5
    } else {
      box = 1; // Reset to box 1 if wrong
    }

    // 3. Calculate next review date
    const nextReviewAt = this.getNextReviewDate(box);

    // 4. Update or Create
    const result = await this.prisma.userWordProgress.upsert({
      where: { userId_entryId: { userId, entryId } },
      update: {
        box,
        nextReviewAt,
        lastReviewedAt: new Date(),
        correctCount: { increment: isCorrect ? 1 : 0 },
        wrongCount: { increment: isCorrect ? 0 : 1 },
      },
      create: {
        userId,
        entryId,
        box,
        nextReviewAt,
        lastReviewedAt: new Date(),
        correctCount: isCorrect ? 1 : 0,
        wrongCount: isCorrect ? 0 : 1,
      },
    });

    // 5. Record activity for XP and streak tracking
    if (isCorrect) {
      // Award XP for correct flashcard review
      await this.activityService.recordActivity(
        userId,
        ActivityType.VOCAB_FLASHCARD,
        XP_POINTS.FLASHCARD_CORRECT,
        { entryId, box, previousBox }
      );

      // Award bonus XP for new word learned
      if (isNewWord) {
        await this.activityService.recordActivity(
          userId,
          ActivityType.VOCAB_NEW_WORD,
          XP_POINTS.NEW_WORD_LEARNED,
          { entryId }
        );
      }
    }

    return result;
  }

  private getNextReviewDate(box: number): Date {
    const now = new Date();
    // Box 1: 1d, Box 2: 2d, Box 3: 4d, Box 4: 7d, Box 5: 30d
    const intervals: Record<number, number> = {
      1: 1,
      2: 2,
      3: 4,
      4: 7,
      5: 30,
    };
    const addDays = intervals[box] || 1;
    now.setDate(now.getDate() + addDays);
    return now;
  }

  // Admin Methods
  async findAllSetsAdmin() {
    return this.prisma.vocabularySet.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { items: true } },
      },
    });
  }

  async createEntry(data: Prisma.VocabularyEntryCreateInput) {
    return this.prisma.vocabularyEntry.create({ data });
  }

  async createSetItem(data: Prisma.VocabularySetItemCreateInput) {
    return this.prisma.vocabularySetItem.create({ data });
  }

  async startSet(slug: string, _userId: string) {
    // Check if set exists
    const set = await this.findSetBySlug(slug);
    if (!set) throw new Error('Set not found');

    // Return dummy started status or implement implicit starting logic involved
    return {
      started: true,
      // biome-ignore lint/suspicious/noExplicitAny: cache service return type inference issue
      setId: (set as any).id,
      startedAt: new Date(),
    };
  }

  async getSetProgress(slug: string, userId: string) {
    const set = await this.prisma.vocabularySet.findUnique({
      where: { slug },
      include: {
        items: { select: { entryId: true } },
      },
    });

    if (!set) return null;

    const entryIds = set.items.map((i: { entryId: string }) => i.entryId);

    if (entryIds.length === 0) {
      return { total: 0, learned: 0, percentage: 0 };
    }

    const [learnedCount, learningPath] = await Promise.all([
      this.prisma.userWordProgress.count({
        where: {
          userId,
          entryId: { in: entryIds },
        },
      }),
      this.prisma.userLearningPath.findUnique({
        where: { userId_setId: { userId, setId: set.id } },
      }),
    ]);

    return {
      total: entryIds.length,
      learned: learnedCount,
      percentage: Math.round((learnedCount / entryIds.length) * 100),
      currentItemIndex: learningPath?.currentItemIndex || 0,
    };
  }

  async updateSetProgress(slug: string, userId: string, data: { currentItemIndex: number }) {
    // biome-ignore lint/suspicious/noExplicitAny: type casting to avoid inference issues with cached return
    const set: any = await this.findSetBySlug(slug);
    if (!set) throw new Error('Set not found');

    return this.prisma.userLearningPath.upsert({
      where: { userId_setId: { userId, setId: set.id } },
      create: {
        userId,
        setId: set.id,
        currentItemIndex: data.currentItemIndex,
        completedItems: data.currentItemIndex, // Initialize completed items same as current index
        totalItems: set.items.length,
        lastStudiedAt: new Date(),
      },
      update: {
        currentItemIndex: data.currentItemIndex,
        completedItems: data.currentItemIndex,
        lastStudiedAt: new Date(),
      },
    });
  }
}
