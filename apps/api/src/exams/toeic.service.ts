import { PrismaClient } from '@english-learning/database';
import { Inject, Injectable, NotFoundException } from '@nestjs/common';

// TOEIC Score Conversion Table (simplified)
const LISTENING_SCORE_TABLE: Record<number, number> = {
  100: 495,
  99: 495,
  98: 490,
  97: 485,
  96: 480,
  95: 475,
  94: 470,
  93: 465,
  92: 460,
  91: 455,
  90: 450,
  89: 445,
  88: 440,
  87: 435,
  86: 430,
  85: 425,
  84: 420,
  83: 415,
  82: 410,
  81: 405,
  80: 400,
  79: 395,
  78: 390,
  77: 385,
  76: 380,
  75: 375,
  74: 370,
  73: 365,
  72: 360,
  71: 355,
  70: 350,
  65: 325,
  60: 300,
  55: 275,
  50: 250,
  45: 225,
  40: 200,
  35: 175,
  30: 150,
  25: 125,
  20: 100,
  15: 75,
  10: 50,
  5: 25,
  0: 5,
};

const READING_SCORE_TABLE: Record<number, number> = {
  100: 495,
  99: 495,
  98: 490,
  97: 485,
  96: 480,
  95: 475,
  94: 470,
  93: 465,
  92: 460,
  91: 455,
  90: 450,
  89: 445,
  88: 440,
  87: 435,
  86: 430,
  85: 425,
  84: 420,
  83: 415,
  82: 410,
  81: 405,
  80: 400,
  79: 395,
  78: 390,
  77: 385,
  76: 380,
  75: 375,
  74: 370,
  73: 365,
  72: 360,
  71: 355,
  70: 350,
  65: 325,
  60: 300,
  55: 275,
  50: 250,
  45: 225,
  40: 200,
  35: 175,
  30: 150,
  25: 125,
  20: 100,
  15: 75,
  10: 50,
  5: 25,
  0: 5,
};

interface SubmitAnswersDto {
  answers: Record<string, string>; // questionId -> answer
  timeSpent: number; // seconds
}

export interface ToeicScoreResult {
  listeningRaw: number;
  listeningScaled: number;
  readingRaw: number;
  readingScaled: number;
  totalScore: number;
  passed: boolean;
  sectionScores: Record<string, { correct: number; total: number }>;
}

@Injectable()
export class ToeicService {
  constructor(@Inject(PrismaClient) private readonly prisma: PrismaClient) {}

  /**
   * Get all TOEIC tests with basic info
   */
  async findAll(params?: { level?: string }) {
    return this.prisma.exam.findMany({
      where: {
        type: 'TOEIC',
        published: true,
        ...(params?.level ? { level: params.level as never } : {}),
      },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        slug: true,
        description: true,
        duration: true,
        level: true,
        thumbnail: true,
        _count: { select: { sections: true, questions: true, results: true } },
      },
    });
  }

  /**
   * Get TOEIC test by slug with sections (without questions for overview)
   */
  async findBySlug(slug: string) {
    const exam = await this.prisma.exam.findUnique({
      where: { slug, type: 'TOEIC', published: true },
      include: {
        sections: {
          orderBy: { order: 'asc' },
          select: {
            id: true,
            name: true,
            skill: true,
            duration: true,
            order: true,
            _count: { select: { questions: true } },
          },
        },
        _count: { select: { questions: true, results: true } },
      },
    });

    if (!exam) {
      throw new NotFoundException('TOEIC test not found');
    }

    return exam;
  }

  /**
   * Get TOEIC test with ALL data for taking exam
   */
  async getFullTest(examId: string) {
    const exam = await this.prisma.exam.findUnique({
      where: { id: examId, type: 'TOEIC', published: true },
      include: {
        sections: {
          orderBy: { order: 'asc' },
          include: {
            questions: {
              orderBy: { order: 'asc' },
              select: {
                id: true,
                question: true,
                questionType: true,
                options: true,
                audioUrl: true,
                imageUrl: true,
                order: true,
                points: true,
              },
            },
          },
        },
      },
    });

    if (!exam) {
      throw new NotFoundException('TOEIC test not found');
    }

    return {
      ...exam,
      // Group sections by skill
      listeningParts: exam.sections.filter((s) => s.skill === 'LISTENING'),
      readingParts: exam.sections.filter((s) => s.skill === 'READING'),
    };
  }

  /**
   * Get single section with questions (for section-by-section mode)
   */
  async getSection(examId: string, sectionId: string) {
    const section = await this.prisma.examSection.findFirst({
      where: { id: sectionId, examId },
      include: {
        questions: {
          orderBy: { order: 'asc' },
          select: {
            id: true,
            question: true,
            questionType: true,
            options: true,
            audioUrl: true,
            imageUrl: true,
            order: true,
            points: true,
          },
        },
        exam: {
          select: { title: true, duration: true },
        },
      },
    });

    if (!section) {
      throw new NotFoundException('Section not found');
    }

    return section;
  }

  /**
   * Submit answers and calculate TOEIC score
   */
  async submitTest(
    userId: string,
    examId: string,
    data: SubmitAnswersDto
  ): Promise<ToeicScoreResult> {
    // Get exam with all questions and correct answers
    const exam = await this.prisma.exam.findUnique({
      where: { id: examId },
      include: {
        sections: {
          include: {
            questions: {
              select: {
                id: true,
                correctAnswer: true,
                sectionId: true,
                points: true,
              },
            },
          },
        },
        questions: {
          select: {
            id: true,
            correctAnswer: true,
            sectionId: true,
            points: true,
          },
        },
      },
    });

    if (!exam) {
      throw new NotFoundException('Exam not found');
    }

    // Calculate scores
    let listeningCorrect = 0;
    let listeningTotal = 0;
    let readingCorrect = 0;
    let readingTotal = 0;
    const sectionScores: Record<string, { correct: number; total: number; name?: string }> = {};

    for (const section of exam.sections) {
      const sectionCorrect = section.questions.filter((q) => {
        const userAnswer = data.answers[q.id];
        return userAnswer && userAnswer.toLowerCase() === q.correctAnswer.toLowerCase();
      }).length;

      sectionScores[section.id] = {
        correct: sectionCorrect,
        total: section.questions.length,
        name: section.name,
      };

      if (section.skill === 'LISTENING') {
        listeningCorrect += sectionCorrect;
        listeningTotal += section.questions.length;
      } else if (section.skill === 'READING') {
        readingCorrect += sectionCorrect;
        readingTotal += section.questions.length;
      }
    }

    // Convert raw scores to scaled scores
    const listeningScaled = this.convertToScaledScore(
      listeningCorrect,
      listeningTotal,
      LISTENING_SCORE_TABLE
    );
    const readingScaled = this.convertToScaledScore(
      readingCorrect,
      readingTotal,
      READING_SCORE_TABLE
    );
    const totalScore = listeningScaled + readingScaled;

    // Save result
    await this.prisma.examResult.create({
      data: {
        userId,
        examId,
        score: totalScore,
        totalScore: 990,
        answers: data.answers,
        sectionScores,
        passed: totalScore >= 450, // Common passing threshold
        timeSpent: data.timeSpent,
        completedAt: new Date(),
      },
    });

    return {
      listeningRaw: listeningCorrect,
      listeningScaled,
      readingRaw: readingCorrect,
      readingScaled,
      totalScore,
      passed: totalScore >= 450,
      sectionScores,
    };
  }

  /**
   * Get user's TOEIC results
   */
  async getUserResults(userId: string) {
    return this.prisma.examResult.findMany({
      where: { userId, exam: { type: 'TOEIC' } },
      orderBy: { completedAt: 'desc' },
      include: {
        exam: {
          select: { id: true, title: true, slug: true },
        },
      },
    });
  }

  /**
   * Get detailed result by ID
   */
  async getResultDetail(resultId: string, userId: string) {
    const result = await this.prisma.examResult.findFirst({
      where: { id: resultId, userId },
      include: {
        exam: {
          include: {
            sections: {
              orderBy: { order: 'asc' },
              include: {
                questions: {
                  orderBy: { order: 'asc' },
                  select: {
                    id: true,
                    question: true,
                    options: true,
                    correctAnswer: true,
                    explanation: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!result) {
      throw new NotFoundException('Result not found');
    }

    return result;
  }

  /**
   * Convert raw score to scaled score using table
   */
  private convertToScaledScore(
    correct: number,
    total: number,
    table: Record<number, number>
  ): number {
    // Normalize to 100-question scale
    const normalized = Math.round((correct / total) * 100);

    // Find closest match in table
    const keys = Object.keys(table)
      .map(Number)
      .sort((a, b) => b - a);
    for (const key of keys) {
      if (normalized >= key) {
        return table[key];
      }
    }
    return 5; // Minimum score
  }
}
