import { Inject, Injectable } from '@nestjs/common';
import { PrismaClient, type VocabularySetItem } from '@prisma/client';
import { CacheService } from '../common/cache/cache.service';

interface DailyChallenge {
  date: string;
  word: {
    id: string;
    word: string;
    definition: string;
    translation: string;
    phonetic?: string;
    example?: string;
  };
  quiz: {
    question: string;
    options: string[];
    correctIndex: number;
  };
  completed: boolean;
  streak: number;
}

@Injectable()
export class DailyChallengeService {
  constructor(
    @Inject(PrismaClient) private readonly prisma: PrismaClient,
    private readonly cache: CacheService
  ) {}

  /**
   * Get today's daily challenge for a user
   */
  async getDailyChallenge(userId: string): Promise<DailyChallenge> {
    const today = this.getDateString();
    const cacheKey = `daily-challenge:${today}`;

    // Try cache first for the word of the day
    let wordOfDay = await this.cache.get<DailyChallenge['word']>(cacheKey);

    if (!wordOfDay) {
      // Get a random word that hasn't been used recently
      wordOfDay = await this.selectWordOfDay(today);
      await this.cache.set(cacheKey, wordOfDay, 86400); // 24 hours
    }

    // Check if user completed today
    const completion = await this.prisma.dailyChallengeCompletion.findUnique({
      where: {
        userId_date: { userId, date: today },
      },
    });

    // Get user's streak
    const streak = await this.getUserStreak(userId);

    // Generate quiz for this word
    const quiz = await this.generateQuiz(wordOfDay);

    return {
      date: today,
      word: wordOfDay,
      quiz,
      completed: !!completion,
      streak,
    };
  }

  /**
   * Complete today's daily challenge
   */
  async completeDailyChallenge(
    userId: string,
    answer: number
  ): Promise<{ success: boolean; correct: boolean; xpEarned: number; newStreak: number }> {
    const today = this.getDateString();
    const challenge = await this.getDailyChallenge(userId);

    if (challenge.completed) {
      return { success: false, correct: false, xpEarned: 0, newStreak: challenge.streak };
    }

    const isCorrect = answer === challenge.quiz.correctIndex;

    // Record completion
    await this.prisma.dailyChallengeCompletion.create({
      data: {
        userId,
        date: today,
        wordId: challenge.word.id,
        correct: isCorrect,
      },
    });

    // Award XP based on correctness and streak via activity log
    const baseXp = isCorrect ? 20 : 5;
    const streakBonus = Math.min(challenge.streak * 2, 20); // Max 20 bonus
    const xpEarned = baseXp + streakBonus;

    // Log activity to track XP (instead of direct user.xp update)
    await this.prisma.userActivity.create({
      data: {
        userId,
        activityType: 'daily_challenge',
        xpEarned,
        metadata: {
          date: today,
          wordId: challenge.word.id,
          correct: isCorrect,
        },
      },
    });

    const newStreak = await this.getUserStreak(userId);

    return {
      success: true,
      correct: isCorrect,
      xpEarned,
      newStreak,
    };
  }

  /**
   * Get user's daily challenge streak
   */
  private async getUserStreak(userId: string): Promise<number> {
    const completions = await this.prisma.dailyChallengeCompletion.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
      take: 30,
    });

    if (completions.length === 0) return 0;

    let streak = 0;
    const today = this.getDateString();
    let expectedDate = today;

    for (const completion of completions) {
      if (completion.date === expectedDate) {
        streak++;
        expectedDate = this.getPreviousDateString(expectedDate);
      } else if (completion.date === this.getPreviousDateString(expectedDate)) {
        // Allow one day gap (yesterday not completed but checking from today)
        if (streak === 0) continue;
        break;
      } else {
        break;
      }
    }

    return streak;
  }

  /**
   * Select word of the day
   */
  private async selectWordOfDay(date: string): Promise<DailyChallenge['word']> {
    // Get random vocabulary item with translations
    const count = await this.prisma.vocabularySetItem.count();
    const randomIndex = count > 0 ? this.getSeededRandom(date) % count : 0;

    const item = await this.prisma.vocabularySetItem.findFirst({
      skip: randomIndex,
      include: {
        entry: true,
      },
    });

    if (!item) {
      // Fallback word
      return {
        id: 'fallback',
        word: 'Hello',
        definition: 'A greeting used when meeting someone',
        translation: 'Xin chào',
      };
    }

    return {
      id: item.id,
      word: item.entry.word,
      definition: item.definition || 'No definition available',
      translation: item.translation || 'Chưa có bản dịch',
      phonetic: item.entry.pronunciation || undefined,
      example: item.example || undefined,
    };
  }

  /**
   * Generate quiz for word
   */
  private async generateQuiz(word: DailyChallenge['word']): Promise<DailyChallenge['quiz']> {
    // Get random wrong answers from VocabularySetItem
    const wrongItems = await this.prisma.vocabularySetItem.findMany({
      where: { id: { not: word.id } },
      take: 3,
      orderBy: { id: 'asc' },
      skip: Math.floor(Math.random() * 10),
    });

    const options = [
      word.translation,
      ...wrongItems.map((item: VocabularySetItem) => item.translation || 'Unknown'),
    ];

    // Shuffle options
    const shuffled = options.sort(() => Math.random() - 0.5);
    const correctIndex = shuffled.indexOf(word.translation);

    return {
      question: `What is the Vietnamese translation of "${word.word}"?`,
      options: shuffled,
      correctIndex,
    };
  }

  /**
   * Get date string in YYYY-MM-DD format
   */
  private getDateString(): string {
    return new Date().toISOString().split('T')[0];
  }

  /**
   * Get previous date string
   */
  private getPreviousDateString(date: string): string {
    const d = new Date(date);
    d.setDate(d.getDate() - 1);
    return d.toISOString().split('T')[0];
  }

  /**
   * Generate seeded random number for consistent daily selection
   */
  private getSeededRandom(seed: string): number {
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
      hash = (hash << 5) - hash + seed.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash);
  }
}
