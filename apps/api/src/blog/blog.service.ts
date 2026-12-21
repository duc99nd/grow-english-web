import { prisma } from '@english-learning/database';
import type { Prisma } from '@english-learning/database';
import { Injectable } from '@nestjs/common';

@Injectable()
export class BlogService {
  async findAll(params: {
    skip?: number;
    take?: number;
    where?: Prisma.BlogPostWhereInput;
    orderBy?: Prisma.BlogPostOrderByWithRelationInput;
  }) {
    const { skip, take, where, orderBy } = params;
    return prisma.blogPost.findMany({
      skip,
      take,
      where: { ...where, status: 'PUBLISHED' },
      orderBy: orderBy || { publishedAt: 'desc' },
    });
  }

  async findOne(slug: string) {
    return prisma.blogPost.findUnique({
      where: { slug },
    });
  }

  async findFeatured() {
    return prisma.blogPost.findFirst({
      where: { status: 'PUBLISHED', featured: true },
      orderBy: { publishedAt: 'desc' },
    });
  }

  async count(where?: Prisma.BlogPostWhereInput) {
    return prisma.blogPost.count({
      where: { ...where, status: 'PUBLISHED' },
    });
  }

  async getCategories() {
    const posts = await prisma.blogPost.findMany({
      where: { status: 'PUBLISHED' },
      select: { categoryId: true },
    });

    const categoryCount = posts.reduce((acc: Record<string, number>, post) => {
      const cat = post.categoryId || 'uncategorized';
      acc[cat] = (acc[cat] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(categoryCount).map(([name, count]) => ({ name, count }));
  }

  // Admin methods
  async create(data: Prisma.BlogPostCreateInput) {
    return prisma.blogPost.create({ data });
  }

  async update(id: string, data: Prisma.BlogPostUpdateInput) {
    return prisma.blogPost.update({
      where: { id },
      data,
    });
  }

  async delete(id: string) {
    return prisma.blogPost.delete({
      where: { id },
    });
  }
}
