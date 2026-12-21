import { ActivityService, ActivityType } from '@/common/activity.service';
import { PrismaClient } from '@english-learning/database';
import type { Prisma } from '@english-learning/database';
import { Inject, Injectable } from '@nestjs/common';
import type {
  GrammarLessonDetail,
  GrammarTopicResponse,
  LearningGoal,
  PracticeAnswerResponse,
  PracticeItemResponse,
  UserGrammarProfileResponse,
} from './dto/grammar.dto';

const BOX_INTERVALS = {
  1: 1,
  2: 2,
  3: 4,
  4: 7,
  5: 14,
};

@Injectable()
export class GrammarService {
  constructor(
    @Inject(PrismaClient) private readonly prisma: PrismaClient,
    @Inject(ActivityService) private readonly activityService: ActivityService
  ) {}
  // ============================================
  // Topics & Lessons
  // ============================================

  async findAllTopics(params?: {
    level?: string;
    search?: string;
    goal?: LearningGoal;
  }): Promise<{ topics: GrammarTopicResponse[]; stats: { topics: number; lessons: number } }> {
    const where: Prisma.GrammarTopicWhereInput = {};

    if (params?.level) {
      where.level = params.level as Prisma.EnumEnglishLevelFilter;
    }
    if (params?.search) {
      where.OR = [
        { title: { contains: params.search, mode: 'insensitive' } },
        { titleVi: { contains: params.search, mode: 'insensitive' } },
        { description: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const topics = await this.prisma.grammarTopic.findMany({
      where,
      orderBy: { order: 'asc' },
      include: {
        lessons: {
          where: { published: true },
          orderBy: { order: 'asc' },
          select: {
            id: true,
            slug: true,
            title: true,
            titleVi: true,
            order: true,
            duration: true,
            published: true,
            free: true,
          },
        },
        _count: {
          select: { lessons: true },
        },
      },
    });

    // Sort by goal relevance if specified
    if (params?.goal) {
      const relevanceKey = `${params.goal.toLowerCase()}Relevance` as keyof (typeof topics)[0];
      topics.sort((a, b) => {
        const aRelevance = (a[relevanceKey] as number) || 5;
        const bRelevance = (b[relevanceKey] as number) || 5;
        return bRelevance - aRelevance;
      });
    }

    const [topicsCount, lessonsCount] = await Promise.all([
      this.prisma.grammarTopic.count(),
      this.prisma.grammarLesson.count({ where: { published: true } }),
    ]);

    return {
      topics: topics as unknown as GrammarTopicResponse[],
      stats: { topics: topicsCount, lessons: lessonsCount },
    };
  }

  async findTopicBySlug(slug: string): Promise<GrammarTopicResponse | null> {
    const topic = await this.prisma.grammarTopic.findUnique({
      where: { slug },
      include: {
        lessons: {
          where: { published: true },
          orderBy: { order: 'asc' },
          select: {
            id: true,
            slug: true,
            title: true,
            titleVi: true,
            order: true,
            duration: true,
            published: true,
            free: true,
          },
        },
        _count: {
          select: { lessons: true },
        },
      },
    });

    return topic as unknown as GrammarTopicResponse;
  }

  async findLessonBySlug(
    topicSlug: string,
    lessonSlug: string
  ): Promise<GrammarLessonDetail | null> {
    const topic = await this.prisma.grammarTopic.findUnique({
      where: { slug: topicSlug },
      select: { id: true },
    });

    if (!topic) return null;

    const lesson = await this.prisma.grammarLesson.findFirst({
      where: {
        slug: lessonSlug,
        topicId: topic.id,
        published: true,
      },
      include: {
        topic: {
          select: { id: true, slug: true, title: true, titleVi: true },
        },
      },
    });

    return lesson as unknown as GrammarLessonDetail;
  }

  async getStats(): Promise<{ topics: number; lessons: number }> {
    const [topicsCount, lessonsCount] = await Promise.all([
      this.prisma.grammarTopic.count(),
      this.prisma.grammarLesson.count({ where: { published: true } }),
    ]);

    return { topics: topicsCount, lessons: lessonsCount };
  }

  // ============================================
  // Practice & SRS
  // ============================================

  async getDailyPractice(userId: string, limit = 10): Promise<PracticeItemResponse[]> {
    const now = new Date();

    // Get due items from SRS
    const dueItems = await this.prisma.userGrammarSrs.findMany({
      where: {
        userId,
        dueAt: { lte: now },
      },
      orderBy: [{ dueAt: 'asc' }, { box: 'asc' }],
      take: limit,
      include: {
        lesson: {
          include: {
            practiceItems: {
              where: { published: true },
              take: 1,
            },
          },
        },
      },
    });

    const items: PracticeItemResponse[] = [];

    for (const srs of dueItems) {
      if (srs.lesson.practiceItems.length > 0) {
        const item = srs.lesson.practiceItems[0];
        items.push({
          id: item.id,
          type: item.type as PracticeItemResponse['type'],
          prompt: item.prompt,
          promptVi: item.promptVi,
          choices: item.choices,
          lessonId: srs.lessonId,
          lessonTitle: srs.lesson.title,
          box: srs.box,
          dueStatus: 'due',
        });
      }
    }

    // If not enough due items, add new lessons
    if (items.length < limit) {
      const existingLessonIds = dueItems.map((d) => d.lessonId);
      const newLessons = await this.prisma.grammarLesson.findMany({
        where: {
          published: true,
          id: { notIn: existingLessonIds },
        },
        take: limit - items.length,
        include: {
          practiceItems: {
            where: { published: true },
            take: 1,
          },
        },
      });

      for (const lesson of newLessons) {
        if (lesson.practiceItems.length > 0) {
          const item = lesson.practiceItems[0];
          items.push({
            id: item.id,
            type: item.type as PracticeItemResponse['type'],
            prompt: item.prompt,
            promptVi: item.promptVi,
            choices: item.choices,
            lessonId: lesson.id,
            lessonTitle: lesson.title,
            dueStatus: 'new',
          });
        }
      }
    }

    return items;
  }

  async submitPracticeAnswer(
    userId: string,
    itemId: string,
    lessonId: string,
    answer: string | string[]
  ): Promise<PracticeAnswerResponse> {
    // Get the practice item
    const item = await this.prisma.grammarPracticeItem.findUnique({
      where: { id: itemId },
    });

    if (!item) {
      throw new Error('Practice item not found');
    }

    // Check answer
    const correctAnswer = item.answer;
    const isCorrect = Array.isArray(correctAnswer)
      ? JSON.stringify(answer) === JSON.stringify(correctAnswer)
      : answer === correctAnswer;

    // Update SRS
    let srs = await this.prisma.userGrammarSrs.findUnique({
      where: { userId_lessonId: { userId, lessonId } },
    });

    const previousBox = srs?.box || 1;
    let newBox = previousBox;

    if (isCorrect) {
      newBox = Math.min(previousBox + 1, 5);
    } else {
      newBox = 1;
    }

    const nextDueAt = new Date();
    nextDueAt.setDate(nextDueAt.getDate() + BOX_INTERVALS[newBox as keyof typeof BOX_INTERVALS]);

    if (srs) {
      srs = await this.prisma.userGrammarSrs.update({
        where: { id: srs.id },
        data: {
          box: newBox,
          dueAt: nextDueAt,
          lastReviewedAt: new Date(),
          totalReviews: { increment: 1 },
          totalCorrect: isCorrect ? { increment: 1 } : undefined,
          correctStreak: isCorrect ? { increment: 1 } : 0,
        },
      });
    } else {
      srs = await this.prisma.userGrammarSrs.create({
        data: {
          userId,
          lessonId,
          box: newBox,
          dueAt: nextDueAt,
          lastReviewedAt: new Date(),
          totalReviews: 1,
          totalCorrect: isCorrect ? 1 : 0,
          correctStreak: isCorrect ? 1 : 0,
        },
      });
    }

    // Record activity for global streak & XP system
    await this.activityService.recordActivity(
      userId,
      ActivityType.GRAMMAR_PRACTICE,
      isCorrect ? 10 : 5,
      {
        itemId,
        lessonId,
        isCorrect,
        previousBox,
        newBox,
      }
    );

    // Update old streak (for backward compatibility with UserGrammarProfile)
    await this.updateStreak(userId);

    return {
      isCorrect,
      correctAnswer,
      explanationVi: item.explanationVi,
      srs: {
        previousBox,
        newBox,
        nextDueAt: nextDueAt.toISOString(),
      },
    };
  }

  // ============================================
  // User Profile & Streak
  // ============================================

  async getOrCreateProfile(userId: string): Promise<UserGrammarProfileResponse> {
    let profile = await this.prisma.userGrammarProfile.findUnique({
      where: { userId },
    });

    if (!profile) {
      profile = await this.prisma.userGrammarProfile.create({
        data: { userId },
      });
    }

    const badges = await this.prisma.userBadge.findMany({
      where: { userId },
      orderBy: { earnedAt: 'desc' },
    });

    const [totalLessons, completedLessons, totalPractice] = await Promise.all([
      this.prisma.grammarLesson.count({ where: { published: true } }),
      this.prisma.userGrammarSrs.count({ where: { userId, box: { gte: 5 } } }),
      this.prisma.userGrammarSrs.aggregate({
        where: { userId },
        _sum: { totalReviews: true },
      }),
    ]);

    return {
      placementLevel: profile.placementLevel,
      placementScore: profile.placementScore,
      learningGoal: profile.learningGoal,
      targetScore: profile.targetScore,
      strengths: profile.strengths as string[] | null,
      weaknesses: profile.weaknesses as string[] | null,
      languageVariant: profile.languageVariant,
      dailyGoalMins: profile.dailyGoalMins,
      streak: {
        current: profile.currentStreak,
        longest: profile.longestStreak,
      },
      badges: badges.map((b) => ({
        type: b.badgeType,
        earnedAt: b.earnedAt.toISOString(),
      })),
      stats: {
        totalLessons,
        completedLessons,
        totalPractice: totalPractice._sum.totalReviews || 0,
      },
    };
  }

  async updateProfile(
    userId: string,
    data: {
      learningGoal?: string;
      targetScore?: string;
      languageVariant?: string;
      dailyGoalMins?: number;
    }
  ): Promise<UserGrammarProfileResponse> {
    // Cast learningGoal to enum type if provided
    const updateData: Prisma.UserGrammarProfileUpdateInput = {
      ...(data.learningGoal && { learningGoal: data.learningGoal as LearningGoal }),
      ...(data.targetScore && { targetScore: data.targetScore }),
      ...(data.languageVariant && { languageVariant: data.languageVariant }),
      ...(data.dailyGoalMins !== undefined && { dailyGoalMins: data.dailyGoalMins }),
    };

    const createData: Prisma.UserGrammarProfileCreateInput = {
      user: { connect: { id: userId } },
      ...(data.learningGoal && { learningGoal: data.learningGoal as LearningGoal }),
      ...(data.targetScore && { targetScore: data.targetScore }),
      ...(data.languageVariant && { languageVariant: data.languageVariant }),
      ...(data.dailyGoalMins !== undefined && { dailyGoalMins: data.dailyGoalMins }),
    };

    await this.prisma.userGrammarProfile.upsert({
      where: { userId },
      update: updateData,
      create: createData,
    });

    return this.getOrCreateProfile(userId);
  }

  private async updateStreak(userId: string): Promise<void> {
    const profile = await this.prisma.userGrammarProfile.findUnique({
      where: { userId },
    });

    if (!profile) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const lastActivity = profile.lastActivityAt;
    let newStreak = profile.currentStreak;

    if (lastActivity) {
      const lastActivityDate = new Date(lastActivity);
      lastActivityDate.setHours(0, 0, 0, 0);

      const diffDays = Math.floor(
        (today.getTime() - lastActivityDate.getTime()) / (1000 * 60 * 60 * 24)
      );

      if (diffDays === 0) {
        // Same day, no change
        return;
      }
      if (diffDays === 1) {
        // Consecutive day
        newStreak += 1;
      } else {
        // Streak broken
        newStreak = 1;
      }
    } else {
      newStreak = 1;
    }

    const longestStreak = Math.max(newStreak, profile.longestStreak);

    await this.prisma.userGrammarProfile.update({
      where: { userId },
      data: {
        currentStreak: newStreak,
        longestStreak,
        lastActivityAt: new Date(),
      },
    });

    // Check for streak badges
    await this.checkStreakBadges(userId, newStreak);
  }

  private async checkStreakBadges(userId: string, streak: number): Promise<void> {
    const badgesToCheck = [
      { streak: 7, type: 'streak_7' },
      { streak: 30, type: 'streak_30' },
      { streak: 100, type: 'streak_100' },
    ];

    for (const badge of badgesToCheck) {
      if (streak >= badge.streak) {
        await this.prisma.userBadge.upsert({
          where: { userId_badgeType: { userId, badgeType: badge.type } },
          update: {},
          create: { userId, badgeType: badge.type },
        });
      }
    }
  }

  // ============================================
  // Mistakes Tracking
  // ============================================

  async getMistakes(userId: string): Promise<{
    topMistakes: Array<{ category: string; count: number; lessonId?: string }>;
    totalMistakes: number;
  }> {
    const mistakes = await this.prisma.userGrammarMistake.findMany({
      where: { userId },
      orderBy: { count: 'desc' },
      take: 5,
    });

    const total = await this.prisma.userGrammarMistake.aggregate({
      where: { userId },
      _sum: { count: true },
    });

    return {
      topMistakes: mistakes.map((m) => ({
        category: m.category,
        count: m.count,
        lessonId: m.lessonId || undefined,
      })),
      totalMistakes: total._sum.count || 0,
    };
  }

  async recordMistake(
    userId: string,
    category: string,
    ruleId?: string,
    lessonId?: string
  ): Promise<void> {
    if (ruleId) {
      await this.prisma.userGrammarMistake.upsert({
        where: { userId_ruleId: { userId, ruleId } },
        update: {
          count: { increment: 1 },
          lastSeenAt: new Date(),
        },
        create: {
          userId,
          category,
          ruleId,
          lessonId,
          count: 1,
        },
      });
    }
  }

  // ============================================
  // Admin CRUD Operations
  // ============================================

  async createTopic(data: Prisma.GrammarTopicCreateInput): Promise<unknown> {
    return this.prisma.grammarTopic.create({ data });
  }

  async updateTopic(id: string, data: Prisma.GrammarTopicUpdateInput): Promise<unknown> {
    return this.prisma.grammarTopic.update({ where: { id }, data });
  }

  async deleteTopic(id: string): Promise<unknown> {
    return this.prisma.grammarTopic.delete({ where: { id } });
  }

  async createLesson(data: Prisma.GrammarLessonCreateInput): Promise<unknown> {
    return this.prisma.grammarLesson.create({ data });
  }

  async updateLesson(id: string, data: Prisma.GrammarLessonUpdateInput): Promise<unknown> {
    return this.prisma.grammarLesson.update({ where: { id }, data });
  }

  async deleteLesson(id: string): Promise<unknown> {
    return this.prisma.grammarLesson.delete({ where: { id } });
  }

  async createPracticeItem(data: Prisma.GrammarPracticeItemCreateInput): Promise<unknown> {
    return this.prisma.grammarPracticeItem.create({ data });
  }

  async updatePracticeItem(
    id: string,
    data: Prisma.GrammarPracticeItemUpdateInput
  ): Promise<unknown> {
    return this.prisma.grammarPracticeItem.update({ where: { id }, data });
  }

  async deletePracticeItem(id: string): Promise<unknown> {
    return this.prisma.grammarPracticeItem.delete({ where: { id } });
  }
}
