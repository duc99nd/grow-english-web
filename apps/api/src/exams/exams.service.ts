import { prisma } from '@english-learning/database';
import type { Prisma } from '@english-learning/database';
import { Injectable } from '@nestjs/common';

@Injectable()
export class ExamsService {
  async findAll(params?: { type?: string; level?: string }): Promise<unknown> {
    const where: Prisma.ExamWhereInput = { published: true };
    if (params?.type) where.type = params.type as Prisma.EnumExamTypeFilter;
    if (params?.level) where.level = params.level as Prisma.EnumEnglishLevelNullableFilter;

    return prisma.exam.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { questions: true } } },
    });
  }

  async findBySlug(slug: string): Promise<unknown> {
    return prisma.exam.findUnique({
      where: { slug, published: true },
      include: { questions: { orderBy: { order: 'asc' } } },
    });
  }

  async getStats(): Promise<unknown> {
    const [examsCount, questionsCount] = await Promise.all([
      prisma.exam.count({ where: { published: true } }),
      prisma.examQuestion.count(),
    ]);
    return { exams: examsCount, questions: questionsCount };
  }

  async submitResult(
    userId: string,
    examId: string,
    answers: Record<string, string>,
    score: number,
    totalScore: number
  ): Promise<unknown> {
    return prisma.examResult.create({
      data: {
        userId,
        examId,
        answers,
        score,
        totalScore,
        passed: score >= totalScore * 0.6,
        completedAt: new Date(),
      },
    });
  }

  async getUserResults(userId: string): Promise<unknown> {
    return prisma.examResult.findMany({
      where: { userId },
      orderBy: { completedAt: 'desc' },
      include: { exam: { select: { id: true, title: true, type: true } } },
    });
  }

  async create(data: Prisma.ExamCreateInput): Promise<unknown> {
    return prisma.exam.create({ data });
  }
  async update(id: string, data: Prisma.ExamUpdateInput): Promise<unknown> {
    return prisma.exam.update({ where: { id }, data });
  }
  async delete(id: string): Promise<unknown> {
    return prisma.exam.delete({ where: { id } });
  }
}
