import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import { CurrentUser } from '@/common/decorators/current-user.decorator';
import type { ReactionType } from '@english-learning/database';
import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { CommunityCategoryService } from './community-category.service';
import { CommunityService } from './community.service';
import type { CreateCommentDto } from './dto/create-comment.dto';
import type { CreatePostDto } from './dto/create-post.dto';
import type { CreateReactionDto } from './dto/create-reaction.dto';
import type { UpdateCommentDto } from './dto/update-comment.dto';
import type { UpdatePostDto } from './dto/update-post.dto';

@ApiTags('community')
@Controller('community')
export class CommunityController {
  constructor(
    @Inject(CommunityService) private readonly communityService: CommunityService,
    @Inject(CommunityCategoryService) private readonly categoryService: CommunityCategoryService
  ) {}

  // ============================================
  // Posts
  // ============================================

  @Get('posts')
  @ApiOperation({ summary: 'Get all published community posts' })
  @ApiQuery({ name: 'skip', required: false, type: Number })
  @ApiQuery({ name: 'take', required: false, type: Number })
  @ApiQuery({ name: 'categoryId', required: false })
  @ApiQuery({ name: 'search', required: false })
  async findAllPosts(
    @Query('skip') skip?: string,
    @Query('take') take?: string,
    @Query('categoryId') categoryId?: string,
    @Query('search') search?: string
  ) {
    return this.communityService.findAll({
      skip: skip ? Number.parseInt(skip) : undefined,
      take: take ? Number.parseInt(take) : undefined,
      categoryId,
      search,
    });
  }

  @Get('posts/my')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: "Get user's own posts" })
  @ApiQuery({ name: 'skip', required: false, type: Number })
  @ApiQuery({ name: 'take', required: false, type: Number })
  async findUserPosts(
    @CurrentUser('id') userId: string,
    @Query('skip') skip?: string,
    @Query('take') take?: string
  ) {
    return this.communityService.findUserPosts(userId, {
      skip: skip ? Number.parseInt(skip) : undefined,
      take: take ? Number.parseInt(take) : undefined,
    });
  }

  @Get('posts/:id')
  @ApiOperation({ summary: 'Get post by ID' })
  async findOnePost(@Param('id') id: string) {
    return this.communityService.findOne(id);
  }

  @Post('posts')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Create a new post (requires authentication)' })
  async createPost(@CurrentUser('id') userId: string, @Body() createPostDto: CreatePostDto) {
    return this.communityService.create({
      title: createPostDto.title,
      content: createPostDto.content,
      tags: createPostDto.tags || [],
      type: createPostDto.type,
      mediaUrls: createPostDto.mediaUrls || [],
      author: { connect: { id: userId } },
      category: { connect: { id: createPostDto.categoryId } },
    });
  }

  @Put('posts/:id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Update own post' })
  async updatePost(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @Body() updatePostDto: UpdatePostDto
  ) {
    const updateData: Record<string, unknown> = {};

    if (updatePostDto.title !== undefined) updateData.title = updatePostDto.title;
    if (updatePostDto.content !== undefined) updateData.content = updatePostDto.content;
    if (updatePostDto.tags !== undefined) updateData.tags = updatePostDto.tags;
    if (updatePostDto.type !== undefined) updateData.type = updatePostDto.type;
    if (updatePostDto.mediaUrls !== undefined) updateData.mediaUrls = updatePostDto.mediaUrls;
    if (updatePostDto.categoryId !== undefined) {
      updateData.category = { connect: { id: updatePostDto.categoryId } };
    }

    return this.communityService.update(id, userId, updateData);
  }

  @Delete('posts/:id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Delete own post' })
  async deletePost(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.communityService.delete(id, userId);
  }

  // ============================================
  // Comments
  // ============================================

  @Get('posts/:id/comments')
  @ApiOperation({ summary: 'Get comments for a post' })
  @ApiQuery({ name: 'skip', required: false, type: Number })
  @ApiQuery({ name: 'take', required: false, type: Number })
  async findPostComments(
    @Param('id') postId: string,
    @Query('skip') skip?: string,
    @Query('take') take?: string
  ) {
    return this.communityService.findPostComments(postId, {
      skip: skip ? Number.parseInt(skip) : undefined,
      take: take ? Number.parseInt(take) : undefined,
    });
  }

  @Post('posts/:id/comments')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Add comment to a post' })
  async createComment(
    @Param('id') postId: string,
    @CurrentUser('id') userId: string,
    @Body() createCommentDto: CreateCommentDto
  ) {
    return this.communityService.createComment(postId, userId, {
      content: createCommentDto.content,
      parentId: createCommentDto.parentId,
    });
  }

  @Put('comments/:id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Update own comment' })
  async updateComment(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @Body() updateCommentDto: UpdateCommentDto
  ) {
    return this.communityService.updateComment(id, userId, {
      content: updateCommentDto.content,
    });
  }

  @Delete('comments/:id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Delete own comment' })
  async deleteComment(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.communityService.deleteComment(id, userId);
  }

  // ============================================
  // Reactions
  // ============================================

  @Get('posts/:id/reactions')
  @ApiOperation({ summary: 'Get reaction counts for a post' })
  async getPostReactions(@Param('id') postId: string) {
    return this.communityService.getPostReactions(postId);
  }

  @Post('posts/:id/react')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Add reaction to a post' })
  async addReaction(
    @Param('id') postId: string,
    @CurrentUser('id') userId: string,
    @Body() reactionDto: CreateReactionDto
  ) {
    return this.communityService.addReaction(postId, userId, reactionDto.type);
  }

  @Delete('posts/:id/react/:type')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Remove reaction from a post' })
  async removeReaction(
    @Param('id') postId: string,
    @Param('type') type: ReactionType,
    @CurrentUser('id') userId: string
  ) {
    return this.communityService.removeReaction(postId, userId, type);
  }

  // ============================================
  // Bookmarks
  // ============================================

  @Get('bookmarks')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: "Get user's bookmarked posts" })
  @ApiQuery({ name: 'skip', required: false, type: Number })
  @ApiQuery({ name: 'take', required: false, type: Number })
  async getUserBookmarks(
    @CurrentUser('id') userId: string,
    @Query('skip') skip?: string,
    @Query('take') take?: string
  ) {
    return this.communityService.getUserBookmarks(userId, {
      skip: skip ? Number.parseInt(skip) : undefined,
      take: take ? Number.parseInt(take) : undefined,
    });
  }

  @Post('posts/:id/bookmark')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Bookmark a post' })
  async addBookmark(@Param('id') postId: string, @CurrentUser('id') userId: string) {
    return this.communityService.addBookmark(postId, userId);
  }

  @Delete('posts/:id/bookmark')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Remove bookmark from a post' })
  async removeBookmark(@Param('id') postId: string, @CurrentUser('id') userId: string) {
    return this.communityService.removeBookmark(postId, userId);
  }

  // ============================================
  // Categories
  // ============================================

  @Get('categories')
  @ApiOperation({ summary: 'Get all community categories' })
  async findAllCategories() {
    return this.categoryService.findAll();
  }

  @Get('categories/:id')
  @ApiOperation({ summary: 'Get category by ID' })
  async findOneCategory(@Param('id') id: string) {
    return this.categoryService.findOne(id);
  }
}
