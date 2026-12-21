import { PrismaClient } from '@english-learning/database';
import { Inject, Injectable, NotFoundException } from '@nestjs/common';

interface SubmitExerciseDto {
  answer: string | string[];
}

export interface ExerciseResult {
  isCorrect: boolean;
  correctAnswer: string | string[];
  explanation?: string;
  earnedXP: number;
}

@Injectable()
export class ExercisesService {
  constructor(@Inject(PrismaClient) private readonly prisma: PrismaClient) {}

  /**
   * Get all exercises for a lesson
   */
  async getExercisesByLesson(lessonId: string) {
    return this.prisma.lessonExercise.findMany({
      where: { lessonId },
      orderBy: { order: 'asc' },
      select: {
        id: true,
        type: true,
        question: true,
        instructions: true,
        options: true,
        points: true,
        order: true,
      },
    });
  }

  /**
   * Get single exercise by ID
   */
  async getExercise(exerciseId: string) {
    const exercise = await this.prisma.lessonExercise.findUnique({
      where: { id: exerciseId },
      select: {
        id: true,
        type: true,
        question: true,
        instructions: true,
        options: true,
        points: true,
        order: true,
      },
    });

    if (!exercise) {
      throw new NotFoundException('Exercise not found');
    }

    return exercise;
  }

  /**
   * Submit answer and check correctness
   */
  async submitAnswer(
    userId: string,
    exerciseId: string,
    data: SubmitExerciseDto,
    timeSpent?: number
  ): Promise<ExerciseResult> {
    const exercise = await this.prisma.lessonExercise.findUnique({
      where: { id: exerciseId },
    });

    if (!exercise) {
      throw new NotFoundException('Exercise not found');
    }

    // Check if answer is correct
    const isCorrect = this.checkAnswer(
      data.answer,
      exercise.correctAnswer as string | string[],
      exercise.type
    );

    // Calculate XP (base points * correctness bonus)
    const earnedXP = isCorrect ? exercise.points : 0;

    // Save result
    await this.prisma.userExerciseResult.create({
      data: {
        userId,
        exerciseId,
        answer: data.answer as never,
        isCorrect,
        earnedXP,
        timeSpent,
        completedAt: new Date(),
      },
    });

    // Update user XP if correct
    if (isCorrect) {
      await this.prisma.user.update({
        where: { id: userId },
        data: {
          totalXP: { increment: earnedXP },
        },
      });
    }

    return {
      isCorrect,
      correctAnswer: exercise.correctAnswer as string | string[],
      explanation: exercise.explanation || undefined,
      earnedXP,
    };
  }

  /**
   * Get user's exercise history
   */
  async getUserResults(userId: string, lessonId?: string) {
    const where: { userId: string; exercise?: { lessonId: string } } = { userId };
    if (lessonId) {
      where.exercise = { lessonId };
    }

    return this.prisma.userExerciseResult.findMany({
      where,
      orderBy: { completedAt: 'desc' },
      take: 50,
      include: {
        exercise: {
          select: {
            id: true,
            type: true,
            question: true,
            lessonId: true,
          },
        },
      },
    });
  }

  /**
   * Get user progress for a lesson
   */
  async getLessonProgress(userId: string, lessonId: string) {
    const exercises = await this.prisma.lessonExercise.findMany({
      where: { lessonId },
      select: { id: true },
    });

    const results = await this.prisma.userExerciseResult.findMany({
      where: {
        userId,
        exerciseId: { in: exercises.map((e) => e.id) },
      },
      orderBy: { completedAt: 'desc' },
      distinct: ['exerciseId'],
    });

    const completed = results.filter((r) => r.isCorrect).length;
    const attempted = results.length;
    const total = exercises.length;

    return {
      total,
      attempted,
      completed,
      progress: total > 0 ? Math.round((completed / total) * 100) : 0,
      totalXP: results.reduce((sum, r) => sum + r.earnedXP, 0),
    };
  }

  /**
   * Check if answer is correct based on exercise type
   */
  private checkAnswer(
    userAnswer: string | string[],
    correctAnswer: string | string[],
    exerciseType: string
  ): boolean {
    const normalize = (s: string) => s.toLowerCase().trim();

    switch (exerciseType) {
      case 'QUIZ':
      case 'TRUE_FALSE':
        return normalize(String(userAnswer)) === normalize(String(correctAnswer));

      case 'FILL_IN_BLANK': {
        // Accept any matching answer (case insensitive)
        const correct = Array.isArray(correctAnswer) ? correctAnswer : [correctAnswer];
        return correct.some((c) => normalize(String(userAnswer)) === normalize(c));
      }

      case 'MATCHING':
      case 'ORDERING':
        // Array comparison
        if (!Array.isArray(userAnswer) || !Array.isArray(correctAnswer)) {
          return false;
        }
        return (
          userAnswer.length === correctAnswer.length &&
          userAnswer.every((a, i) => normalize(a) === normalize(correctAnswer[i]))
        );

      default:
        return normalize(String(userAnswer)) === normalize(String(correctAnswer));
    }
  }

  /**
   * Admin: Create exercise
   */
  async create(
    lessonId: string,
    data: {
      type: string;
      question: string;
      instructions?: string;
      options?: unknown;
      correctAnswer: unknown;
      explanation?: string;
      points?: number;
      order?: number;
    }
  ) {
    return this.prisma.lessonExercise.create({
      data: {
        lessonId,
        type: data.type as never,
        question: data.question,
        instructions: data.instructions,
        options: data.options as never,
        correctAnswer: data.correctAnswer as never,
        explanation: data.explanation,
        points: data.points || 10,
        order: data.order || 0,
      },
    });
  }

  /**
   * Admin: Update exercise
   */
  async update(
    exerciseId: string,
    data: Partial<{
      type: string;
      question: string;
      instructions: string;
      options: unknown;
      correctAnswer: unknown;
      explanation: string;
      points: number;
      order: number;
    }>
  ) {
    return this.prisma.lessonExercise.update({
      where: { id: exerciseId },
      data: data as never,
    });
  }

  /**
   * Admin: Delete exercise
   */
  async delete(exerciseId: string) {
    return this.prisma.lessonExercise.delete({
      where: { id: exerciseId },
    });
  }
}
