import { ActivityService, ActivityType } from '@/common/activity.service';
import {
  PrismaClient,
  type UserWordProgress,
  type VocabularyEntry,
} from '@english-learning/database';
import { Inject, Injectable } from '@nestjs/common';

@Injectable()
export class FlashcardsService {
  constructor(
    @Inject(PrismaClient) private prisma: PrismaClient,
    @Inject(ActivityService) private readonly activityService: ActivityService
  ) {}

  /**
   * Get vocabularies due for review
   */
  async getDueCards(
    userId: string,
    limit = 20
  ): Promise<(UserWordProgress & { entry: VocabularyEntry })[]> {
    return this.prisma.userWordProgress.findMany({
      where: {
        userId,
        nextReviewAt: { lte: new Date() },
      },
      include: {
        entry: true,
      },
      orderBy: { nextReviewAt: 'asc' },
      take: limit,
    });
  }

  /**
   * Get all flashcards for a user
   */
  async findAll(userId: string): Promise<UserWordProgress[]> {
    return this.prisma.userWordProgress.findMany({
      where: { userId },
      include: {
        entry: {
          include: {
            items: {
              include: {
                set: true,
              },
            },
          },
        },
      },
      orderBy: { nextReviewAt: 'asc' },
    });
  }

  /**
   * Add a new card manually (or via 'add to flashcard' button)
   */
  async addCard(userId: string, entryId: string): Promise<UserWordProgress> {
    // Check if already exists
    const existing = await this.prisma.userWordProgress.findUnique({
      where: { userId_entryId: { userId, entryId } },
    });

    if (existing) {
      return existing;
    }

    return this.prisma.userWordProgress.create({
      data: {
        userId,
        entryId,
        nextReviewAt: new Date(),
        box: 1,
      },
      include: {
        entry: true,
      },
    });
  }

  /**
   * Get vocabularies not yet started for a specific set
   */
  async getNewCards(userId: string, setId: string, limit = 10): Promise<VocabularyEntry[]> {
    const learntEntryIds = await this.prisma.userWordProgress.findMany({
      where: { userId },
      select: { entryId: true },
    });

    const excludeIds = learntEntryIds.map((f) => f.entryId);

    return this.prisma.vocabularyEntry.findMany({
      where: {
        items: { some: { setId } },
        id: { notIn: excludeIds },
      },
      take: limit,
    });
  }

  /**
   * Process a flashcard review using Leitner system
   * @param quality 0-5 rating (0: blackout, 5: perfect)
   */
  async reviewCard(userId: string, entryId: string, quality: number): Promise<UserWordProgress> {
    // 1. Get current state or create new
    let card = await this.prisma.userWordProgress.findUnique({
      where: {
        userId_entryId: { userId, entryId },
      },
    });

    if (!card) {
      card = await this.prisma.userWordProgress.create({
        data: {
          userId,
          entryId,
          lastReviewedAt: new Date(),
          nextReviewAt: new Date(), // Updated below
          box: 1,
        },
      });
    }

    // 2. Calculate next review interval using Leitner System
    // Map box to interval (days)
    const boxIntervals: Record<number, number> = {
      1: 1,
      2: 3,
      3: 7,
      4: 14,
      5: 30,
    };

    let newBox = card.box;

    if (quality >= 3) {
      // Correct: Move to next box
      newBox = Math.min(5, card.box + 1);
    } else {
      // Incorrect: Reset to box 1
      newBox = 1;
    }

    const interval = boxIntervals[newBox] || 1;
    const nextReviewDate = new Date();
    nextReviewDate.setDate(nextReviewDate.getDate() + interval);

    // 3. Update database
    const updatedCard = await this.prisma.userWordProgress.update({
      where: { id: card.id },
      data: {
        lastReviewedAt: new Date(),
        nextReviewAt: nextReviewDate,
        box: newBox,
        correctCount: quality >= 3 ? { increment: 1 } : undefined,
        wrongCount: quality < 3 ? { increment: 1 } : undefined,
      },
    });

    // 4. Record activity for global streak & XP system
    await this.activityService.recordActivity(
      userId,
      ActivityType.VOCAB_FLASHCARD,
      5, // 5 XP per flashcard review
      {
        entryId,
        quality,
        box: newBox,
        isCorrect: quality >= 3,
      }
    );

    return updatedCard;
  }

  async getSetProgress(userId: string, setId: string) {
    // Count total unique entries in the set
    // Since items are set-entry relations, we count items
    const totalWords = await this.prisma.vocabularySetItem.count({ where: { setId } });

    // Count learnt words (entries in this set that have progress)
    const learntWords = await this.prisma.userWordProgress.count({
      where: {
        userId,
        entry: {
          items: {
            some: { setId },
          },
        },
      },
    });

    // Count mastered words (box 5)
    const masteredWords = await this.prisma.userWordProgress.count({
      where: {
        userId,
        box: 5,
        entry: {
          items: {
            some: { setId },
          },
        },
      },
    });

    return {
      total: totalWords,
      learnt: learntWords,
      mastered: masteredWords,
      percentage: totalWords > 0 ? Math.round((learntWords / totalWords) * 100) : 0,
    };
  }
}
