import { PrismaClient } from '@english-learning/database';
import { Inject, Injectable, Logger } from '@nestjs/common';

interface AnswerResult {
  isCorrect: boolean;
  pointsEarned: number;
  newScore: number;
  streak: number;
  speedBonus: number;
  streakMultiplier: number;
}

interface GameRewards {
  xpEarned: number;
  seedsEarned: number;
  rank: number;
}

@Injectable()
export class ScoringService {
  private readonly logger = new Logger(ScoringService.name);

  // Base points for correct answer
  private readonly BASE_POINTS = 100;

  // Speed bonuses based on response time (ms)
  private readonly SPEED_BONUSES = [
    { maxTime: 3000, bonus: 50 }, // Under 3 seconds
    { maxTime: 7000, bonus: 25 }, // Under 7 seconds
    { maxTime: 12000, bonus: 10 }, // Under 12 seconds
  ];

  // Streak multipliers
  private readonly STREAK_MULTIPLIERS = [
    { minStreak: 10, multiplier: 2.0 },
    { minStreak: 5, multiplier: 1.5 },
    { minStreak: 3, multiplier: 1.2 },
  ];

  // Rewards based on rank
  private readonly RANK_REWARDS = [
    { rank: 1, xp: 100, seeds: 50 },
    { rank: 2, xp: 75, seeds: 30 },
    { rank: 3, xp: 50, seeds: 20 },
    { rank: 4, xp: 25, seeds: 10 },
  ];

  constructor(@Inject(PrismaClient) private readonly prisma: PrismaClient) {}

  /**
   * Calculate points for an answer
   */
  calculatePoints(
    isCorrect: boolean,
    responseTime: number,
    currentStreak: number
  ): { points: number; speedBonus: number; streakMultiplier: number; newStreak: number } {
    if (!isCorrect) {
      return { points: 0, speedBonus: 0, streakMultiplier: 1, newStreak: 0 };
    }

    // Base points
    let points = this.BASE_POINTS;

    // Speed bonus
    const speedBonus = this.getSpeedBonus(responseTime);
    points += speedBonus;

    // Streak multiplier
    const newStreak = currentStreak + 1;
    const streakMultiplier = this.getStreakMultiplier(newStreak);
    points = Math.round(points * streakMultiplier);

    return { points, speedBonus, streakMultiplier, newStreak };
  }

  /**
   * Get speed bonus based on response time
   */
  private getSpeedBonus(responseTime: number): number {
    for (const { maxTime, bonus } of this.SPEED_BONUSES) {
      if (responseTime <= maxTime) {
        return bonus;
      }
    }
    return 0;
  }

  /**
   * Get streak multiplier
   */
  private getStreakMultiplier(streak: number): number {
    for (const { minStreak, multiplier } of this.STREAK_MULTIPLIERS) {
      if (streak >= minStreak) {
        return multiplier;
      }
    }
    return 1;
  }

  /**
   * Process an answer and update participant score
   */
  async processAnswer(
    participantId: string,
    questionId: string,
    answer: number,
    responseTime: number
  ): Promise<AnswerResult> {
    // Get participant and question
    const participant = await this.prisma.quizParticipant.findUnique({
      where: { id: participantId },
    });

    const question = await this.prisma.quizRoomQuestion.findUnique({
      where: { id: questionId },
    });

    if (!participant || !question) {
      throw new Error('Participant or question not found');
    }

    const isCorrect = answer === question.correctAnswer;
    const { points, speedBonus, streakMultiplier, newStreak } = this.calculatePoints(
      isCorrect,
      responseTime,
      participant.streak
    );

    // Save answer
    await this.prisma.quizAnswer.create({
      data: {
        participantId,
        questionId,
        answer,
        isCorrect,
        responseTime,
        pointsEarned: points,
      },
    });

    // Update participant
    const updatedParticipant = await this.prisma.quizParticipant.update({
      where: { id: participantId },
      data: {
        score: participant.score + points,
        streak: newStreak,
        correctAnswers: isCorrect ? participant.correctAnswers + 1 : participant.correctAnswers,
        totalAnswers: participant.totalAnswers + 1,
        avgResponseTime:
          (participant.avgResponseTime * participant.totalAnswers + responseTime) /
          (participant.totalAnswers + 1),
      },
    });

    return {
      isCorrect,
      pointsEarned: points,
      newScore: updatedParticipant.score,
      streak: newStreak,
      speedBonus,
      streakMultiplier,
    };
  }

  /**
   * Get leaderboard for a room
   */
  async getLeaderboard(roomId: string) {
    const participants = await this.prisma.quizParticipant.findMany({
      where: { roomId },
      orderBy: { score: 'desc' },
      select: {
        id: true,
        userId: true,
        nickname: true,
        avatar: true,
        score: true,
        correctAnswers: true,
        streak: true,
      },
    });

    return participants.map((p, index) => ({
      ...p,
      rank: index + 1,
    }));
  }

  /**
   * Finalize game and calculate rewards
   */
  async finalizeGame(roomId: string): Promise<Map<string, GameRewards>> {
    const participants = await this.prisma.quizParticipant.findMany({
      where: { roomId },
      orderBy: { score: 'desc' },
    });

    const rewardsMap = new Map<string, GameRewards>();

    for (let i = 0; i < participants.length; i++) {
      const participant = participants[i];
      const rank = i + 1;

      // Get rewards based on rank
      const rewardTier =
        this.RANK_REWARDS.find((r) => r.rank === rank) ||
        this.RANK_REWARDS[this.RANK_REWARDS.length - 1];

      const rewards: GameRewards = {
        xpEarned: rewardTier.xp,
        seedsEarned: rewardTier.seeds,
        rank,
      };

      rewardsMap.set(participant.userId, rewards);

      // Update participant rank
      await this.prisma.quizParticipant.update({
        where: { id: participant.id },
        data: { rank },
      });

      // Save to match history
      await this.prisma.quizMatchHistory.create({
        data: {
          roomId,
          userId: participant.userId,
          rank,
          score: participant.score,
          correct: participant.correctAnswers,
          total: participant.totalAnswers,
          xpEarned: rewards.xpEarned,
          seedsEarned: rewards.seedsEarned,
        },
      });

      // Award XP and seeds to user
      await this.prisma.user.update({
        where: { id: participant.userId },
        data: {
          totalXP: { increment: rewards.xpEarned },
          seeds: { increment: rewards.seedsEarned },
        },
      });

      this.logger.log(
        `Player ${participant.nickname} ranked #${rank}, earned ${rewards.xpEarned} XP and ${rewards.seedsEarned} seeds`
      );
    }

    return rewardsMap;
  }
}
