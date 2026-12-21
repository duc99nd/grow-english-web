import { PrismaClient } from '@english-learning/database';
import type { Prisma } from '@english-learning/database';
import { Inject, Injectable } from '@nestjs/common';

@Injectable()
export class LearningPathService {
  constructor(@Inject(PrismaClient) private prisma: PrismaClient) {}

  async getUserLearningPath(userId: string, setId: string) {
    return this.prisma.userLearningPath.findUnique({
      where: {
        userId_setId: { userId, setId },
      },
      include: {
        set: {
          include: {
            _count: { select: { items: true } },
          },
        },
      },
    });
  }

  async getAllUserPaths(userId: string) {
    return this.prisma.userLearningPath.findMany({
      where: { userId },
      include: {
        set: {
          include: {
            _count: { select: { items: true } },
          },
        },
      },
      orderBy: { lastStudiedAt: 'desc' },
    });
  }

  async startOrContinuePath(userId: string, setId: string) {
    // Get total items in set
    const set = await this.prisma.vocabularySet.findUnique({
      where: { id: setId },
      include: { _count: { select: { items: true } } },
    });

    if (!set) {
      throw new Error('Vocabulary set not found');
    }

    const totalItems = set._count.items;

    // Upsert learning path
    return this.prisma.userLearningPath.upsert({
      where: {
        userId_setId: { userId, setId },
      },
      update: {
        lastStudiedAt: new Date(),
      },
      create: {
        userId,
        setId,
        totalItems,
        currentItemIndex: 0,
        completedItems: 0,
      },
      include: {
        set: {
          include: {
            items: {
              orderBy: { order: 'asc' },
              include: { entry: true },
            },
          },
        },
      },
    });
  }

  async updateProgress(userId: string, setId: string, itemIndex: number, isCorrect: boolean) {
    const path = await this.prisma.userLearningPath.findUnique({
      where: { userId_setId: { userId, setId } },
    });

    if (!path) {
      throw new Error('Learning path not found');
    }

    const updates: Prisma.UserLearningPathUpdateInput = {
      lastStudiedAt: new Date(),
      currentItemIndex: itemIndex + 1,
    };

    if (isCorrect) {
      updates.completedItems = { increment: 1 };
    }

    // Check if completed
    if (itemIndex + 1 >= path.totalItems) {
      updates.completedAt = new Date();
    }

    return this.prisma.userLearningPath.update({
      where: { userId_setId: { userId, setId } },
      data: updates,
    });
  }

  async resetPath(userId: string, setId: string) {
    return this.prisma.userLearningPath.update({
      where: { userId_setId: { userId, setId } },
      data: {
        currentItemIndex: 0,
        completedItems: 0,
        completedAt: null,
        lastStudiedAt: new Date(),
      },
    });
  }
}
