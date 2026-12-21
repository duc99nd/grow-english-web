import { PrismaClient } from '@english-learning/database';
import { Inject, Injectable } from '@nestjs/common';
import type { Quest, QuestPeriod, UserQuestProgress } from '@prisma/client';

@Injectable()
export class QuestsService {
  constructor(@Inject(PrismaClient) private readonly prisma: PrismaClient) {}

  /**
   * Get quests for a specific period with user progress
   */
  async getQuestsWithProgress(userId: string, period: QuestPeriod) {
    const periodDates = this.getPeriodDates(period);

    // Get all active quests for this period
    const quests = await this.prisma.quest.findMany({
      where: {
        type: period,
        isActive: true,
      },
      orderBy: { order: 'asc' },
    });

    // Get user's progress for these quests
    const progress = await this.prisma.userQuestProgress.findMany({
      where: {
        userId,
        questId: { in: quests.map((q: Quest) => q.id) },
        periodStart: periodDates.start,
      },
    });

    const progressMap = new Map(progress.map((p: UserQuestProgress) => [p.questId, p]));

    return quests.map((quest: Quest) => {
      const userProgress = progressMap.get(quest.id);
      const requirement = quest.requirement as { action: string; count: number };

      return {
        id: quest.id,
        type: quest.type,
        title: quest.title,
        titleVi: quest.titleVi,
        description: quest.description,
        descriptionVi: quest.descriptionVi,
        icon: quest.icon,
        seedsReward: quest.seedsReward,
        xpReward: quest.xpReward,
        target: requirement.count,
        progress: userProgress?.progress ?? 0,
        completed: userProgress?.completed ?? false,
        claimed: userProgress?.completedAt != null,
        periodEnd: periodDates.end,
      };
    });
  }

  /**
   * Initialize or update quest progress
   */
  async updateQuestProgress(userId: string, action: string, increment = 1) {
    // Find all active quests that match this action
    const matchingQuests = await this.prisma.quest.findMany({
      where: {
        isActive: true,
        requirement: {
          path: ['action'],
          equals: action,
        },
      },
    });

    const results = [];

    for (const quest of matchingQuests) {
      const periodDates = this.getPeriodDates(quest.type);
      const requirement = quest.requirement as { count: number };

      // Upsert progress
      const progress = await this.prisma.userQuestProgress.upsert({
        where: {
          userId_questId_periodStart: {
            userId,
            questId: quest.id,
            periodStart: periodDates.start,
          },
        },
        update: {
          progress: { increment },
        },
        create: {
          userId,
          questId: quest.id,
          progress: increment,
          target: requirement.count,
          periodStart: periodDates.start,
          periodEnd: periodDates.end,
        },
      });

      // Check if completed
      if (progress.progress >= progress.target && !progress.completed) {
        await this.prisma.userQuestProgress.update({
          where: { id: progress.id },
          data: { completed: true },
        });
        results.push({ questId: quest.id, completed: true });
      } else {
        results.push({ questId: quest.id, progress: progress.progress });
      }
    }

    return results;
  }

  /**
   * Claim quest reward
   */
  async claimQuestReward(userId: string, questId: string) {
    const quest = await this.prisma.quest.findUnique({
      where: { id: questId },
    });

    if (!quest) {
      throw new Error('Quest not found');
    }

    const periodDates = this.getPeriodDates(quest.type);

    const progress = await this.prisma.userQuestProgress.findUnique({
      where: {
        userId_questId_periodStart: {
          userId,
          questId,
          periodStart: periodDates.start,
        },
      },
    });

    if (!progress) {
      throw new Error('Quest progress not found');
    }

    if (!progress.completed) {
      throw new Error('Quest not completed');
    }

    if (progress.completedAt) {
      throw new Error('Quest already claimed');
    }

    // Get current user balance
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { seeds: true, totalXP: true },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Transaction: mark as claimed, add rewards
    await this.prisma.$transaction([
      // Mark as claimed
      this.prisma.userQuestProgress.update({
        where: { id: progress.id },
        data: { completedAt: new Date() },
      }),
      // Add seeds
      this.prisma.user.update({
        where: { id: userId },
        data: {
          seeds: { increment: quest.seedsReward },
          totalXP: { increment: quest.xpReward },
        },
      }),
      // Record transaction
      this.prisma.seedTransaction.create({
        data: {
          userId,
          amount: quest.seedsReward,
          type: 'EARN_QUEST',
          reason: `Completed quest: ${quest.title}`,
          referenceType: 'quest',
          referenceId: questId,
          balanceAfter: user.seeds + quest.seedsReward,
        },
      }),
    ]);

    return {
      success: true,
      rewards: {
        seeds: quest.seedsReward,
        xp: quest.xpReward,
      },
    };
  }

  private getPeriodDates(period: QuestPeriod) {
    const now = new Date();
    let start: Date;
    let end: Date;

    switch (period) {
      case 'DAILY': {
        start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        end = new Date(start);
        end.setDate(end.getDate() + 1);
        break;
      }
      case 'WEEKLY': {
        const dayOfWeek = now.getDay();
        start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayOfWeek);
        end = new Date(start);
        end.setDate(end.getDate() + 7);
        break;
      }
      case 'MONTHLY': {
        start = new Date(now.getFullYear(), now.getMonth(), 1);
        end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
        break;
      }
      default: {
        start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        end = new Date(start);
        end.setDate(end.getDate() + 1);
      }
    }

    return { start, end };
  }
}
