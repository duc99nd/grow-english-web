import { PrismaClient } from '@english-learning/database';
import type { Prisma } from '@english-learning/database';
import { Inject, Injectable } from '@nestjs/common';

@Injectable()
export class SkillsService {
  constructor(@Inject(PrismaClient) private readonly prisma: PrismaClient) {}

  async findAll(params: { skill?: string; level?: string }) {
    const { skill, level } = params;
    const where: Prisma.SkillLessonWhereInput = { published: true };

    if (skill) where.skill = skill as Prisma.EnumSkillFilter;
    if (level) where.level = level as Prisma.EnumEnglishLevelFilter;

    return this.prisma.skillLesson.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(data: Prisma.SkillLessonCreateInput) {
    const { content, ...rest } = data;
    return this.prisma.skillLesson.create({
      data: {
        ...rest,
        content: content ?? {},
        published: rest.published ?? false,
      },
    });
  }
}
