import { PrismaClient } from '@english-learning/database';
import type { EnglishLevel, PlacementTestAttempt } from '@english-learning/database';
import { Inject, Injectable, NotFoundException } from '@nestjs/common';

export interface QuestionResponse {
  id: string;
  question: string;
  questionVi: string | null;
  options: string[] | null;
  type: string;
  category: string;
}

export interface TestResult {
  testId: string;
  score: number;
  level: EnglishLevel;
  levelDescription: string;
  strengths: string[];
  weaknesses: string[];
  recommendations: Array<{
    lessonId: string;
    title: string;
    reason: string;
  }>;
  completedAt: string;
}

@Injectable()
export class PlacementTestService {
  // English level score ranges (matching database EnglishLevel enum)
  private readonly LEVEL_RANGES: Record<EnglishLevel, { min: number; max: number }> = {
    BEGINNER: { min: 0, max: 29 },
    ELEMENTARY: { min: 30, max: 49 },
    INTERMEDIATE: { min: 50, max: 69 },
    UPPER_INTERMEDIATE: { min: 70, max: 84 },
    ADVANCED: { min: 85, max: 100 },
  };

  private readonly LEVEL_DESCRIPTIONS: Record<EnglishLevel, string> = {
    BEGINNER: 'Beginner - Can understand and use familiar everyday expressions (CEFR A1)',
    ELEMENTARY: 'Elementary - Can communicate in simple and routine tasks (CEFR A2)',
    INTERMEDIATE: 'Intermediate - Can deal with most situations while traveling (CEFR B1)',
    UPPER_INTERMEDIATE: 'Upper Intermediate - Can interact with fluency and spontaneity (CEFR B2)',
    ADVANCED: 'Advanced - Can express ideas fluently and spontaneously (CEFR C1-C2)',
  };

  constructor(@Inject(PrismaClient) private readonly prisma: PrismaClient) {}

  /**
   * Start a new placement test for a user
   * Returns first batch of questions (adaptive: start at B1 level)
   */
  async startTest(userId?: string): Promise<{ testId: string; questions: QuestionResponse[] }> {
    // Create new test attempt
    const attempt = await this.prisma.placementTestAttempt.create({
      data: {
        userId,
        score: 0,
        level: 'INTERMEDIATE', // Will be updated after completion
        answers: {},
        strengths: [],
        weaknesses: [],
        completedAt: new Date(), // Will be updated later
      },
    });

    // Get initial questions (start with INTERMEDIATE level)
    const questions = await this.getAdaptiveQuestions('INTERMEDIATE', 5);

    return {
      testId: attempt.id,
      questions: questions.map((q) => ({
        id: q.id,
        question: q.question,
        questionVi: q.questionVi,
        options: q.options as string[] | null,
        type: q.type,
        category: q.category,
      })),
    };
  }

  /**
   * Submit an answer and get next questions (adaptive)
   */
  async submitAnswer(
    testId: string,
    questionId: string,
    answer: string,
    userId?: string
  ): Promise<{ isCorrect: boolean; nextQuestions?: QuestionResponse[]; completed?: boolean }> {
    // Get test attempt
    const attempt = await this.prisma.placementTestAttempt.findUnique({
      where: { id: testId },
    });

    if (!attempt) {
      throw new NotFoundException('Test attempt not found');
    }

    // Verify ownership if user is logged in, or if attempt belongs to a user
    if (userId && attempt.userId && attempt.userId !== userId) {
      throw new NotFoundException('Test attempt not found');
    }
    // If attempt has userId but no userId provided -> error (guest trying to access user test)
    if (attempt.userId && !userId) {
      // Allow this? Maybe for now strictly require auth for user tests.
      // Actually, we should probably allow submitting if we have the testId for guest flows, but secure it for users.
      // Let's stick to: if attempt has userId, requester must provide matching userId.
      throw new NotFoundException('Test attempt not found');
    }

    // Get question to check answer
    const question = await this.prisma.placementQuestion.findUnique({
      where: { id: questionId },
    });

    if (!question) {
      throw new NotFoundException('Question not found');
    }

    const isCorrect = question.correctAnswer === answer;

    // Update answers in attempt
    const answers = (attempt.answers as Record<string, string>) || {};
    answers[questionId] = answer;

    await this.prisma.placementTestAttempt.update({
      where: { id: testId },
      data: { answers },
    });

    // Calculate current progress
    const totalAnswered = Object.keys(answers).length;
    const TOTAL_QUESTIONS = 15; // Total questions in test

    // If test is complete
    if (totalAnswered >= TOTAL_QUESTIONS) {
      await this.calculateAndSaveResult(testId);
      return { isCorrect, completed: true };
    }

    // Get next batch of questions (adaptive based on performance)
    const currentLevel = await this.determineCurrentLevel(testId);
    const nextQuestions = await this.getAdaptiveQuestions(currentLevel, 3, Object.keys(answers));

    return {
      isCorrect,
      nextQuestions: nextQuestions.map((q) => ({
        id: q.id,
        question: q.question,
        questionVi: q.questionVi,
        options: q.options as string[] | null,
        type: q.type,
        category: q.category,
      })),
    };
  }

  /**
   * Calculate final result and save
   */
  private async calculateAndSaveResult(testId: string): Promise<void> {
    const attempt = await this.prisma.placementTestAttempt.findUnique({
      where: { id: testId },
    });

    if (!attempt) {
      throw new NotFoundException('Test attempt not found');
    }

    const answers = (attempt.answers as Record<string, string>) || {};
    const questionIds = Object.keys(answers);

    // Get all questions to check answers
    const questions = await this.prisma.placementQuestion.findMany({
      where: { id: { in: questionIds } },
    });

    // Calculate score and category performance
    let correctCount = 0;
    const categoryScores: Record<string, { correct: number; total: number }> = {};

    for (const question of questions) {
      const userAnswer = answers[question.id];
      const isCorrect = question.correctAnswer === userAnswer;

      if (isCorrect) correctCount++;

      // Track category performance
      if (!categoryScores[question.category]) {
        categoryScores[question.category] = { correct: 0, total: 0 };
      }
      categoryScores[question.category].total++;
      if (isCorrect) categoryScores[question.category].correct++;
    }

    // Calculate final score (percentage)
    const score = Math.round((correctCount / questions.length) * 100);

    // Determine CEFR level
    const level = this.scoreToLevel(score);

    // Analyze strengths and weaknesses
    const { strengths, weaknesses } = this.analyzePerformance(categoryScores);

    // Update attempt with final results
    await this.prisma.placementTestAttempt.update({
      where: { id: testId },
      data: {
        score,
        level,
        strengths,
        weaknesses,
        completedAt: new Date(),
      },
    });

    // Update user's grammar profile with placement results if user exists
    if (attempt.userId) {
      await this.updateUserProfile(attempt.userId, level, score, strengths, weaknesses);
    }
  }

  /**
   * Claim an anonymous test result for a user
   */
  async claimResult(testId: string, userId: string): Promise<TestResult> {
    const attempt = await this.prisma.placementTestAttempt.findUnique({
      where: { id: testId },
    });

    if (!attempt) {
      throw new NotFoundException('Test result not found');
    }

    if (attempt.userId) {
      throw new Error('Test result already claimed');
    }

    // Link attempt to user
    const updatedAttempt = await this.prisma.placementTestAttempt.update({
      where: { id: testId },
      data: { userId },
    });

    // Update user profile
    await this.updateUserProfile(
      userId,
      updatedAttempt.level,
      updatedAttempt.score,
      updatedAttempt.strengths as string[],
      updatedAttempt.weaknesses as string[]
    );

    return this.getResult(testId, userId);
  }

  /**
   * Get test result
   */
  async getResult(testId: string, userId?: string): Promise<TestResult> {
    const attempt = await this.prisma.placementTestAttempt.findUnique({
      where: { id: testId },
    });

    if (!attempt) {
      throw new NotFoundException('Test result not found');
    }

    if (userId && attempt.userId && attempt.userId !== userId) {
      throw new NotFoundException('Test result not found');
    }

    // Generate recommendations
    const recommendations = await this.generateRecommendations(attempt);

    return {
      testId: attempt.id,
      score: attempt.score,
      level: attempt.level,
      levelDescription: this.LEVEL_DESCRIPTIONS[attempt.level],
      strengths: attempt.strengths as string[],
      weaknesses: attempt.weaknesses as string[],
      recommendations,
      completedAt: attempt.completedAt.toISOString(),
    };
  }

  /**
   * Get user's test attempts
   */
  async getUserAttempts(userId: string): Promise<PlacementTestAttempt[]> {
    return this.prisma.placementTestAttempt.findMany({
      where: { userId },
      orderBy: { completedAt: 'desc' },
      take: 10,
    });
  }

  // ============================================
  // Helper Methods
  // ============================================

  /**
   * Get adaptive questions based on current performance
   */
  private async getAdaptiveQuestions(
    level: EnglishLevel,
    count: number,
    excludeIds: string[] = []
  ) {
    return this.prisma.placementQuestion.findMany({
      where: {
        level,
        published: true,
        id: { notIn: excludeIds },
      },
      orderBy: { order: 'asc' },
      take: count,
    });
  }

  /**
   * Determine current performance level for adaptive questioning
   */
  private async determineCurrentLevel(testId: string): Promise<EnglishLevel> {
    const attempt = await this.prisma.placementTestAttempt.findUnique({
      where: { id: testId },
    });

    if (!attempt) return 'INTERMEDIATE';

    const answers = (attempt.answers as Record<string, string>) || {};
    const questionIds = Object.keys(answers);

    if (questionIds.length === 0) return 'INTERMEDIATE';

    const questions = await this.prisma.placementQuestion.findMany({
      where: { id: { in: questionIds } },
    });

    let correctCount = 0;
    for (const question of questions) {
      if (question.correctAnswer === answers[question.id]) {
        correctCount++;
      }
    }

    const accuracy = correctCount / questions.length;

    // Adaptive logic: adjust difficulty based on accuracy
    if (accuracy >= 0.8) {
      // Increase difficulty
      const levels: EnglishLevel[] = [
        'BEGINNER',
        'ELEMENTARY',
        'INTERMEDIATE',
        'UPPER_INTERMEDIATE',
        'ADVANCED',
      ];
      const currentIndex = levels.indexOf(attempt.level);
      return levels[Math.min(currentIndex + 1, levels.length - 1)];
    }
    if (accuracy <= 0.4) {
      // Decrease difficulty
      const levels: EnglishLevel[] = [
        'BEGINNER',
        'ELEMENTARY',
        'INTERMEDIATE',
        'UPPER_INTERMEDIATE',
        'ADVANCED',
      ];
      const currentIndex = levels.indexOf(attempt.level);
      return levels[Math.max(currentIndex - 1, 0)];
    }

    return attempt.level; // Keep same level
  }

  /**
   * Convert score to CEFR level
   */
  private scoreToLevel(score: number): EnglishLevel {
    for (const [level, range] of Object.entries(this.LEVEL_RANGES)) {
      if (score >= range.min && score <= range.max) {
        return level as EnglishLevel;
      }
    }
    return 'INTERMEDIATE'; // Default
  }

  /**
   * Analyze performance by category to determine strengths/weaknesses
   */
  private analyzePerformance(categoryScores: Record<string, { correct: number; total: number }>) {
    const strengths: string[] = [];
    const weaknesses: string[] = [];

    for (const [category, stats] of Object.entries(categoryScores)) {
      const accuracy = stats.correct / stats.total;
      if (accuracy >= 0.7) {
        strengths.push(category);
      } else if (accuracy <= 0.4) {
        weaknesses.push(category);
      }
    }

    return { strengths, weaknesses };
  }

  /**
   * Update user grammar profile with placement results
   */
  private async updateUserProfile(
    userId: string,
    level: EnglishLevel,
    score: number,
    strengths: string[],
    weaknesses: string[]
  ) {
    await this.prisma.userGrammarProfile.upsert({
      where: { userId },
      update: {
        placementLevel: level,
        placementScore: score,
        placementDate: new Date(),
        strengths,
        weaknesses,
      },
      create: {
        userId,
        placementLevel: level,
        placementScore: score,
        placementDate: new Date(),
        strengths,
        weaknesses,
        languageVariant: 'EN_US',
        dailyGoalMins: 15,
        currentStreak: 0,
        longestStreak: 0,
      },
    });
  }

  /**
   * Generate personalized learning recommendations
   */
  private async generateRecommendations(
    attempt: PlacementTestAttempt
  ): Promise<Array<{ lessonId: string; title: string; reason: string }>> {
    const recommendations: Array<{ lessonId: string; title: string; reason: string }> = [];
    const weaknesses = attempt.weaknesses as string[];

    // Recommend lessons for weak areas
    if (weaknesses && weaknesses.length > 0) {
      for (const weakness of weaknesses.slice(0, 3)) {
        // Get lessons that match this category
        const lessons = await this.prisma.grammarLesson.findMany({
          where: {
            published: true,
            topic: {
              title: { contains: weakness, mode: 'insensitive' },
            },
          },
          include: {
            topic: { select: { title: true } },
          },
          take: 1,
        });

        if (lessons.length > 0) {
          const lesson = lessons[0];
          recommendations.push({
            lessonId: lesson.id,
            title: lesson.title,
            reason: `Improve your ${weakness} skills`,
          });
        }
      }
    }

    // Add level-appropriate courses
    const levelCourses = await this.prisma.course.findMany({
      where: {
        level: attempt.level,
        published: true,
      },
      take: 2,
    });

    for (const course of levelCourses) {
      recommendations.push({
        lessonId: course.id,
        title: course.title,
        reason: `Perfect for your ${attempt.level} level`,
      });
    }

    return recommendations;
  }
}
