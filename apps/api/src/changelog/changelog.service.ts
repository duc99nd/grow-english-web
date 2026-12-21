import { type ChangelogType, PrismaClient } from '@english-learning/database';
import { Inject, Injectable } from '@nestjs/common';

@Injectable()
export class ChangelogService {
  constructor(@Inject(PrismaClient) private prisma: PrismaClient) {}

  async findAll(options?: { type?: ChangelogType; limit?: number; page?: number }) {
    const limit = options?.limit || 20;
    const page = options?.page || 1;
    const skip = (page - 1) * limit;

    const where = {
      publishedAt: { not: null },
      ...(options?.type && { type: options.type }),
    };

    const [items, total] = await Promise.all([
      this.prisma.changelog.findMany({
        where,
        orderBy: { publishedAt: 'desc' },
        take: limit,
        skip,
        include: {
          author: { select: { id: true, name: true, image: true } },
        },
      }),
      this.prisma.changelog.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findAllAdmin(options?: {
    type?: string;
    limit?: number;
    page?: number;
    status?: 'published' | 'draft' | 'all';
  }) {
    const limit = options?.limit || 20;
    const page = options?.page || 1;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};

    if (options?.type) {
      where.type = options.type;
    }

    if (options?.status === 'published') {
      where.publishedAt = { not: null };
    } else if (options?.status === 'draft') {
      where.publishedAt = null;
    }

    const [items, total] = await Promise.all([
      this.prisma.changelog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip,
        include: {
          author: { select: { id: true, name: true, image: true } },
        },
      }),
      this.prisma.changelog.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string) {
    return this.prisma.changelog.findUnique({
      where: { id },
      include: {
        author: { select: { id: true, name: true, image: true } },
      },
    });
  }

  // Admin operations
  async create(data: {
    version: string;
    title: string;
    content: string;
    type?: string;
    authorId?: string;
    publishedAt?: Date | null;
  }) {
    return this.prisma.changelog.create({
      data: {
        version: data.version,
        title: data.title,
        content: data.content,
        type:
          (data.type as
            | 'FEATURE'
            | 'IMPROVEMENT'
            | 'FIX'
            | 'BREAKING'
            | 'DEPRECATED'
            | 'SECURITY') || 'FEATURE',
        authorId: data.authorId,
        publishedAt: data.publishedAt,
      },
    });
  }

  async update(
    id: string,
    data: {
      version?: string;
      title?: string;
      content?: string;
      type?: string;
      publishedAt?: Date | null;
    }
  ) {
    return this.prisma.changelog.update({
      where: { id },
      data: {
        ...data,
        type: data.type as
          | 'FEATURE'
          | 'IMPROVEMENT'
          | 'FIX'
          | 'BREAKING'
          | 'DEPRECATED'
          | 'SECURITY'
          | undefined,
      },
    });
  }

  async delete(id: string) {
    return this.prisma.changelog.delete({ where: { id } });
  }

  async publish(id: string) {
    return this.prisma.changelog.update({
      where: { id },
      data: { publishedAt: new Date() },
    });
  }

  async unpublish(id: string) {
    return this.prisma.changelog.update({
      where: { id },
      data: { publishedAt: null },
    });
  }
}
