import { type Prisma, PrismaClient } from '@english-learning/database';
import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';

@Injectable()
export class CommunityCategoryService {
  constructor(@Inject(PrismaClient) private readonly prisma: PrismaClient) {}

  async findAll() {
    const categories = await this.prisma.communityCategory.findMany({
      orderBy: { order: 'asc' },
      include: {
        _count: {
          select: { posts: true },
        },
      },
    });

    return categories.map((cat) => ({
      ...cat,
      postCount: cat._count.posts,
    }));
  }

  async findOne(id: string) {
    const category = await this.prisma.communityCategory.findUnique({
      where: { id },
      include: {
        _count: {
          select: { posts: true },
        },
        children: true,
      },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  async create(data: Prisma.CommunityCategoryCreateInput) {
    // Get the highest order value
    const lastCategory = await this.prisma.communityCategory.findFirst({
      orderBy: { order: 'desc' },
      select: { order: true },
    });

    const order = (lastCategory?.order ?? -1) + 1;

    return this.prisma.communityCategory.create({
      data: {
        ...data,
        order,
      },
    });
  }

  async update(id: string, data: Prisma.CommunityCategoryUpdateInput) {
    const category = await this.prisma.communityCategory.findUnique({
      where: { id },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return this.prisma.communityCategory.update({
      where: { id },
      data,
    });
  }

  async delete(id: string) {
    const category = await this.prisma.communityCategory.findUnique({
      where: { id },
      include: {
        _count: {
          select: { posts: true },
        },
      },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    if (category._count.posts > 0) {
      throw new BadRequestException(
        `Cannot delete category with ${category._count.posts} posts. Please reassign or delete the posts first.`
      );
    }

    await this.prisma.communityCategory.delete({
      where: { id },
    });

    return { success: true, message: 'Category deleted successfully' };
  }

  async reorder(categoryIds: string[]) {
    // Update the order of categories based on the array index
    const updates = categoryIds.map((id, index) =>
      this.prisma.communityCategory.update({
        where: { id },
        data: { order: index },
      })
    );

    await this.prisma.$transaction(updates);

    return { success: true, message: 'Categories reordered successfully' };
  }
}
