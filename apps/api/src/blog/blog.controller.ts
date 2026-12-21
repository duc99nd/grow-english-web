import { RequirePermissions } from '@/auth/decorators/require-permissions.decorator';
import { AdminGuard } from '@/auth/guards/admin.guard';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '@/auth/guards/permissions.guard';
import { AdminPermission } from '@/auth/permissions';
import type { Prisma } from '@english-learning/database';
import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  NotFoundException,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { BlogService } from './blog.service';

@ApiTags('blog')
@Controller('blog')
export class BlogController {
  constructor(@Inject(BlogService) private readonly blogService: BlogService) {}

  @Get()
  @ApiOperation({ summary: 'Get all published blog posts' })
  @ApiQuery({ name: 'category', required: false })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'skip', required: false, type: Number })
  @ApiQuery({ name: 'take', required: false, type: Number })
  async findAll(
    @Query('category') category?: string,
    @Query('search') search?: string,
    @Query('skip') skip?: string,
    @Query('take') take?: string
  ) {
    const where: Record<string, unknown> = {};

    if (category && category !== 'all') {
      where.category = category;
    }
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [posts, total, featured] = await Promise.all([
      this.blogService.findAll({
        skip: skip ? Number.parseInt(skip) : undefined,
        take: take ? Number.parseInt(take) : undefined,
        where,
      }),
      this.blogService.count(where),
      this.blogService.findFeatured(),
    ]);

    return { posts, total, featured };
  }

  @Get('categories')
  @ApiOperation({ summary: 'Get all blog categories with counts' })
  async getCategories() {
    return this.blogService.getCategories();
  }

  @Get(':slug')
  @ApiOperation({ summary: 'Get blog post by slug' })
  async findOne(@Param('slug') slug: string) {
    const post = await this.blogService.findOne(slug);
    if (!post) {
      throw new NotFoundException('Blog post not found');
    }
    return post;
  }

  // Admin endpoints
  @Post()
  @UseGuards(JwtAuthGuard, AdminGuard, PermissionsGuard)
  @RequirePermissions(AdminPermission.BLOG_WRITE)
  @ApiOperation({ summary: 'Create a new blog post (Admin only)' })
  async create(@Body() data: Prisma.BlogPostCreateInput) {
    return this.blogService.create(data);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, AdminGuard, PermissionsGuard)
  @RequirePermissions(AdminPermission.BLOG_WRITE)
  @ApiOperation({ summary: 'Update a blog post (Admin only)' })
  async update(@Param('id') id: string, @Body() data: Prisma.BlogPostUpdateInput) {
    return this.blogService.update(id, data);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, AdminGuard, PermissionsGuard)
  @RequirePermissions(AdminPermission.BLOG_DELETE)
  @ApiOperation({ summary: 'Delete a blog post (Admin only)' })
  async delete(@Param('id') id: string) {
    return this.blogService.delete(id);
  }
}
