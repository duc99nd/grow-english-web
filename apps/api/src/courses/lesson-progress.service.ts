import { prisma } from '@english-learning/database';
import { Injectable, Logger } from '@nestjs/common';

interface ProgressUpdateDto {
  watchedSeconds: number;
  totalSeconds: number;
}

interface CourseProgressSummary {
  completedLessons: number;
  totalLessons: number;
  progressPercent: number;
  lastAccessedLessonId: string | null;
}

@Injectable()
export class LessonProgressService {
  private readonly logger = new Logger(LessonProgressService.name);

  /**
   * Update lesson watch progress (called periodically during video playback)
   */
  async updateProgress(
    userId: string,
    lessonId: string,
    dto: ProgressUpdateDto
  ): Promise<{ completed: boolean; progressPercent: number }> {
    const { watchedSeconds, totalSeconds } = dto;

    // Calculate if lesson should be marked as complete (watched 90%+)
    const progressPercent = totalSeconds > 0 ? (watchedSeconds / totalSeconds) * 100 : 0;
    const shouldComplete = progressPercent >= 90;

    const progress = await prisma.lessonProgress.upsert({
      where: {
        userId_lessonId: { userId, lessonId },
      },
      create: {
        userId,
        lessonId,
        watchedSeconds,
        totalSeconds,
        completed: shouldComplete,
        completedAt: shouldComplete ? new Date() : null,
      },
      update: {
        watchedSeconds,
        totalSeconds,
        completed: shouldComplete,
        completedAt: shouldComplete ? new Date() : undefined,
      },
    });

    // Update course enrollment progress
    await this.updateCourseProgress(userId, lessonId);

    return {
      completed: progress.completed,
      progressPercent: Math.round(progressPercent),
    };
  }

  /**
   * Mark a lesson as complete manually
   */
  async markComplete(userId: string, lessonId: string): Promise<void> {
    await prisma.lessonProgress.upsert({
      where: {
        userId_lessonId: { userId, lessonId },
      },
      create: {
        userId,
        lessonId,
        completed: true,
        completedAt: new Date(),
      },
      update: {
        completed: true,
        completedAt: new Date(),
      },
    });

    await this.updateCourseProgress(userId, lessonId);
  }

  /**
   * Get lesson progress for a specific lesson
   */
  async getLessonProgress(
    userId: string,
    lessonId: string
  ): Promise<{ watchedSeconds: number; completed: boolean } | null> {
    const progress = await prisma.lessonProgress.findUnique({
      where: {
        userId_lessonId: { userId, lessonId },
      },
      select: {
        watchedSeconds: true,
        completed: true,
      },
    });

    return progress;
  }

  /**
   * Get overall course progress for a user
   */
  async getCourseProgress(userId: string, courseId: string): Promise<CourseProgressSummary> {
    // Get all lessons in the course
    const lessons = await prisma.courseLesson.findMany({
      where: { courseId, published: true },
      select: { id: true },
    });

    const totalLessons = lessons.length;
    const lessonIds = lessons.map((l) => l.id);

    // Get completed lessons count
    const completedProgress = await prisma.lessonProgress.findMany({
      where: {
        userId,
        lessonId: { in: lessonIds },
        completed: true,
      },
      select: { lessonId: true },
    });

    const completedLessons = completedProgress.length;
    const progressPercent =
      totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

    // Get last accessed lesson
    const lastProgress = await prisma.lessonProgress.findFirst({
      where: {
        userId,
        lessonId: { in: lessonIds },
      },
      orderBy: { updatedAt: 'desc' },
      select: { lessonId: true },
    });

    return {
      completedLessons,
      totalLessons,
      progressPercent,
      lastAccessedLessonId: lastProgress?.lessonId ?? null,
    };
  }

  /**
   * Get all lesson progress for a course (for sidebar display)
   */
  async getAllLessonProgress(
    userId: string,
    courseId: string
  ): Promise<Map<string, { watchedSeconds: number; completed: boolean }>> {
    const lessons = await prisma.courseLesson.findMany({
      where: { courseId },
      select: { id: true },
    });

    const progress = await prisma.lessonProgress.findMany({
      where: {
        userId,
        lessonId: { in: lessons.map((l) => l.id) },
      },
      select: {
        lessonId: true,
        watchedSeconds: true,
        completed: true,
      },
    });

    const progressMap = new Map<string, { watchedSeconds: number; completed: boolean }>();
    for (const p of progress) {
      progressMap.set(p.lessonId, {
        watchedSeconds: p.watchedSeconds,
        completed: p.completed,
      });
    }

    return progressMap;
  }

  /**
   * Update course enrollment progress when lesson progress changes
   */
  private async updateCourseProgress(userId: string, lessonId: string): Promise<void> {
    // Get the course for this lesson
    const lesson = await prisma.courseLesson.findUnique({
      where: { id: lessonId },
      select: { courseId: true },
    });

    if (!lesson) return;

    const courseProgress = await this.getCourseProgress(userId, lesson.courseId);

    // Update enrollment record
    await prisma.courseEnrollment.updateMany({
      where: {
        userId,
        courseId: lesson.courseId,
      },
      data: {
        progress: courseProgress.progressPercent,
        completedLessons: courseProgress.completedLessons,
        currentLessonId: courseProgress.lastAccessedLessonId,
        lastAccessedAt: new Date(),
        completedAt: courseProgress.progressPercent === 100 ? new Date() : null,
      },
    });
  }
}
