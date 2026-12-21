import { PrismaClient } from '@english-learning/database';
import { Inject, Injectable } from '@nestjs/common';

@Injectable()
export class ProgressService {
  constructor(@Inject(PrismaClient) private readonly prisma: PrismaClient) {}

  async getUserProgress(userId: string) {
    const progress = await this.prisma.progress.findMany({
      where: { userId },
      include: { lesson: { include: { course: true } } },
      orderBy: { updatedAt: 'desc' },
    });

    const stats = {
      totalCompleted: progress.filter((p: { completed: boolean }) => p.completed).length,
      totalInProgress: progress.filter((p: { completed: boolean }) => !p.completed).length,
      totalTimeSpent: progress.reduce(
        (acc: number, p: { timeSpent?: number | null }) => acc + (p.timeSpent || 0),
        0
      ),
    };

    return { data: progress, stats };
  }

  async upsertProgress(
    userId: string,
    data: { lessonId: string; completed: boolean; score?: number; timeSpent?: number }
  ) {
    const { lessonId, completed, score, timeSpent } = data;

    return this.prisma.progress.upsert({
      where: { userId_lessonId: { userId, lessonId } },
      update: {
        completed,
        score,
        timeSpent,
        completedAt: completed ? new Date() : null,
      },
      create: {
        userId,
        lessonId,
        completed,
        score,
        timeSpent,
        completedAt: completed ? new Date() : null,
      },
    });
  }
}
