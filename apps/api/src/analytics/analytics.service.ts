import { PrismaClient } from '@english-learning/database';
import { Inject, Injectable } from '@nestjs/common';

export interface CourseStats {
  id: string;
  title: string;
  enrollments: number;
  completionRate: number;
}

export interface Activity {
  id: string;
  userId: string;
  userName: string;
  action: string;
  item: string;
  createdAt: Date;
}

export interface DailyStats {
  date: string;
  count: number;
}

export interface LevelDistribution {
  level: string;
  count: number;
}

@Injectable()
export class AnalyticsService {
  constructor(@Inject(PrismaClient) private readonly prisma: PrismaClient) {}

  // ============================================
  // Admin Statistics
  // ============================================

  async getAdminOverview() {
    const [
      totalUsers,
      activeUsers,
      totalCourses,
      totalLessons,
      totalVocabularyWords,
      newUsersThisWeek,
    ] = await Promise.all([
      this.getTotalUsers(),
      this.getActiveUsers(7),
      this.getTotalCourses(),
      this.getTotalLessons(),
      this.getTotalVocabularyWords(),
      this.getNewUsersThisWeek(),
    ]);

    const averageCompletionRate = await this.getAverageCompletionRate();

    return {
      totalUsers,
      activeUsers,
      totalCourses,
      totalLessons,
      totalVocabularyWords,
      newUsersThisWeek,
      averageCompletionRate,
    };
  }

  async getTotalUsers(): Promise<number> {
    return this.prisma.user.count();
  }

  async getActiveUsers(days: number): Promise<number> {
    const since = new Date();
    since.setDate(since.getDate() - days);

    // Count users who have any learning activity in the past N days
    const [wordProgressUsers, enrollmentUsers] = await Promise.all([
      this.prisma.userWordProgress.findMany({
        where: {
          lastReviewedAt: { gte: since },
        },
        select: { userId: true },
        distinct: ['userId'],
      }),
      this.prisma.courseEnrollment.findMany({
        where: {
          lastAccessedAt: { gte: since },
        },
        select: { userId: true },
        distinct: ['userId'],
      }),
    ]);

    // Combine and get unique user IDs
    const uniqueUserIds = new Set([
      ...wordProgressUsers.map((u) => u.userId),
      ...enrollmentUsers.map((u) => u.userId),
    ]);

    return uniqueUserIds.size;
  }

  async getNewUsersThisWeek(): Promise<number> {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    return this.prisma.user.count({
      where: {
        createdAt: { gte: weekAgo },
      },
    });
  }

  async getUsersByLevel(): Promise<LevelDistribution[]> {
    const users = await this.prisma.user.groupBy({
      by: ['level'],
      _count: { level: true },
    });

    return users.map((u) => ({
      level: u.level || 'UNKNOWN',
      count: u._count.level,
    }));
  }

  async getTotalCourses(): Promise<number> {
    return this.prisma.course.count();
  }

  async getPublishedCourses(): Promise<number> {
    return this.prisma.course.count({
      where: { published: true },
    });
  }

  async getTotalLessons(): Promise<number> {
    const [legacyLessons, courseLessons] = await Promise.all([
      this.prisma.lesson.count(),
      this.prisma.courseLesson.count(),
    ]);
    return legacyLessons + courseLessons;
  }

  async getTotalVocabularyWords(): Promise<number> {
    return this.prisma.vocabularyEntry.count();
  }

  async getTotalExercises(): Promise<number> {
    const [grammarPractice, examQuestions] = await Promise.all([
      this.prisma.grammarPracticeItem.count(),
      this.prisma.examQuestion.count(),
    ]);
    return grammarPractice + examQuestions;
  }

  async getTopCourses(limit = 5): Promise<CourseStats[]> {
    const courses = await this.prisma.course.findMany({
      where: { published: true },
      orderBy: { enrollments: 'desc' },
      take: limit,
      select: {
        id: true,
        title: true,
        enrollments: true,
        _count: {
          select: { courseEnrollments: true },
        },
      },
    });

    // Calculate completion rate for each course
    const coursesWithCompletion = await Promise.all(
      courses.map(async (course) => {
        const enrollments = await this.prisma.courseEnrollment.findMany({
          where: { courseId: course.id },
          select: { progress: true },
        });

        const completionRate =
          enrollments.length > 0
            ? enrollments.reduce((sum, e) => sum + e.progress, 0) / enrollments.length
            : 0;

        return {
          id: course.id,
          title: course.title,
          enrollments: course.enrollments,
          completionRate: Math.round(completionRate),
        };
      })
    );

    return coursesWithCompletion;
  }

  async getAverageCompletionRate(): Promise<number> {
    const enrollments = await this.prisma.courseEnrollment.aggregate({
      _avg: { progress: true },
    });
    return Math.round(enrollments._avg.progress || 0);
  }

  async getDailyActiveUsers(days = 7): Promise<DailyStats[]> {
    const result: DailyStats[] = [];
    const today = new Date();

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);

      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const [wordProgressUsers, enrollmentUsers] = await Promise.all([
        this.prisma.userWordProgress.findMany({
          where: {
            lastReviewedAt: {
              gte: date,
              lt: nextDate,
            },
          },
          select: { userId: true },
          distinct: ['userId'],
        }),
        this.prisma.courseEnrollment.findMany({
          where: {
            lastAccessedAt: {
              gte: date,
              lt: nextDate,
            },
          },
          select: { userId: true },
          distinct: ['userId'],
        }),
      ]);

      const uniqueUserIds = new Set([
        ...wordProgressUsers.map((u) => u.userId),
        ...enrollmentUsers.map((u) => u.userId),
      ]);

      result.push({
        date: date.toISOString().split('T')[0],
        count: uniqueUserIds.size,
      });
    }

    return result;
  }

  async getRecentActivity(limit = 10): Promise<Activity[]> {
    // Combine recent activities from different sources
    const [recentEnrollments, recentProgress] = await Promise.all([
      this.prisma.courseEnrollment.findMany({
        orderBy: { enrolledAt: 'desc' },
        take: limit,
        include: {
          user: { select: { id: true, name: true } },
          course: { select: { title: true } },
        },
      }),
      this.prisma.userWordProgress.findMany({
        where: { lastReviewedAt: { not: null } },
        orderBy: { lastReviewedAt: 'desc' },
        take: limit,
        include: {
          user: { select: { id: true, name: true } },
          entry: { select: { word: true } },
        },
      }),
    ]);

    const activities: Activity[] = [
      ...recentEnrollments.map((e) => ({
        id: e.id,
        userId: e.userId,
        userName: e.user.name || 'Anonymous',
        action: 'enrolled in',
        item: e.course.title,
        createdAt: e.enrolledAt,
      })),
      ...recentProgress.map((p) => ({
        id: p.id,
        userId: p.userId,
        userName: p.user.name || 'Anonymous',
        action: 'reviewed',
        item: p.entry.word,
        createdAt: p.lastReviewedAt || p.nextReviewAt,
      })),
    ];

    // Sort by date and limit
    return activities.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).slice(0, limit);
  }

  // ============================================
  // User Statistics
  // ============================================

  async getUserProgress(userId: string) {
    const [vocabularyProgress, courseProgress, grammarProfile, badges] = await Promise.all([
      this.getVocabularyProgress(userId),
      this.getCourseProgress(userId),
      this.getGrammarProgress(userId),
      this.getUserBadges(userId),
    ]);

    return {
      vocabulary: vocabularyProgress,
      courses: courseProgress,
      grammar: grammarProfile,
      badges,
    };
  }

  async getUserStats(userId: string) {
    const [wordsLearned, setsCompleted, streak, daysActive, totalReviews] = await Promise.all([
      this.getWordsLearned(userId),
      this.getSetsCompleted(userId),
      this.getCurrentStreak(userId),
      this.getDaysActive(userId),
      this.getTotalReviews(userId),
    ]);

    return {
      wordsLearned,
      setsCompleted,
      streak,
      daysActive,
      totalReviews,
    };
  }

  private async getVocabularyProgress(userId: string) {
    const progress = await this.prisma.userWordProgress.groupBy({
      by: ['box'],
      where: { userId },
      _count: { box: true },
    });

    const total = progress.reduce((sum, p) => sum + p._count.box, 0);
    const mastered = progress.filter((p) => p.box >= 4).reduce((sum, p) => sum + p._count.box, 0);

    const dueForReview = await this.prisma.userWordProgress.count({
      where: {
        userId,
        nextReviewAt: { lte: new Date() },
      },
    });

    return {
      total,
      mastered,
      dueForReview,
      boxDistribution: progress.map((p) => ({
        box: p.box,
        count: p._count.box,
      })),
    };
  }

  private async getCourseProgress(userId: string) {
    const enrollments = await this.prisma.courseEnrollment.findMany({
      where: { userId },
      include: {
        course: {
          select: { id: true, title: true, slug: true, lessonCount: true },
        },
      },
    });

    return enrollments.map((e) => ({
      courseId: e.courseId,
      title: e.course.title,
      slug: e.course.slug,
      progress: e.progress,
      completedLessons: e.completedLessons,
      totalLessons: e.course.lessonCount,
      isCompleted: e.completedAt !== null,
    }));
  }

  private async getGrammarProgress(userId: string) {
    const profile = await this.prisma.userGrammarProfile.findUnique({
      where: { userId },
    });

    if (!profile) {
      return null;
    }

    return {
      level: profile.placementLevel,
      score: profile.placementScore,
      goal: profile.learningGoal,
      streak: profile.currentStreak,
      longestStreak: profile.longestStreak,
      strengths: profile.strengths,
      weaknesses: profile.weaknesses,
    };
  }

  private async getUserBadges(userId: string) {
    const badges = await this.prisma.userBadge.findMany({
      where: { userId },
      orderBy: { earnedAt: 'desc' },
    });

    return badges.map((b) => ({
      type: b.badgeType,
      earnedAt: b.earnedAt,
    }));
  }

  private async getWordsLearned(userId: string): Promise<number> {
    // Words in box 3 or higher are considered "learned"
    return this.prisma.userWordProgress.count({
      where: {
        userId,
        box: { gte: 3 },
      },
    });
  }

  private async getSetsCompleted(userId: string): Promise<number> {
    return this.prisma.userLearningPath.count({
      where: {
        userId,
        completedAt: { not: null },
      },
    });
  }

  private async getCurrentStreak(userId: string): Promise<number> {
    const profile = await this.prisma.userGrammarProfile.findUnique({
      where: { userId },
      select: { currentStreak: true },
    });
    return profile?.currentStreak || 0;
  }

  private async getDaysActive(userId: string): Promise<number> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { createdAt: true },
    });

    if (!user) return 0;

    const diffTime = Math.abs(new Date().getTime() - user.createdAt.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  private async getTotalReviews(userId: string): Promise<number> {
    const progress = await this.prisma.userWordProgress.aggregate({
      where: { userId },
      _sum: { correctCount: true, wrongCount: true },
    });
    return (progress._sum.correctCount || 0) + (progress._sum.wrongCount || 0);
  }
}
