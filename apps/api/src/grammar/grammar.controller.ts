import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import { CurrentUser } from '@/common/decorators/current-user.decorator';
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
import type {
  GetLessonsQueryDto,
  SubmitPracticeAnswerDto,
  UpdateGrammarProfileDto,
} from './dto/grammar.dto';
import { GrammarService } from './grammar.service';

interface JwtUser {
  userId: string;
  email: string;
}

@ApiTags('grammar')
@Controller('grammar')
export class GrammarController {
  constructor(@Inject(GrammarService) private readonly grammarService: GrammarService) {}

  // ============================================
  // Public Endpoints
  // ============================================

  @Get()
  @ApiOperation({ summary: 'Get all grammar topics with lessons' })
  @ApiQuery({ name: 'level', required: false })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'goal', required: false })
  async findAll(@Query() query: GetLessonsQueryDto): Promise<unknown> {
    return this.grammarService.findAllTopics(query);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get grammar statistics' })
  async getStats(): Promise<unknown> {
    return this.grammarService.getStats();
  }

  @Get('topics/:slug')
  @ApiOperation({ summary: 'Get grammar topic by slug' })
  async findTopic(@Param('slug') slug: string): Promise<unknown> {
    const topic = await this.grammarService.findTopicBySlug(slug);
    if (!topic) {
      throw new NotFoundException('Grammar topic not found');
    }
    return topic;
  }

  @Get('topics/:topicSlug/lessons/:lessonSlug')
  @ApiOperation({ summary: 'Get grammar lesson by slug' })
  async findLesson(
    @Param('topicSlug') topicSlug: string,
    @Param('lessonSlug') lessonSlug: string
  ): Promise<unknown> {
    const lesson = await this.grammarService.findLessonBySlug(topicSlug, lessonSlug);
    if (!lesson) {
      throw new NotFoundException('Grammar lesson not found');
    }
    return lesson;
  }

  // ============================================
  // Protected Endpoints (Require Login)
  // ============================================

  @Get('practice/today')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get daily practice items based on SRS' })
  async getDailyPractice(
    @CurrentUser() user: JwtUser,
    @Query('limit') limit?: string
  ): Promise<unknown> {
    const items = await this.grammarService.getDailyPractice(
      user.userId,
      limit ? Number.parseInt(limit, 10) : 10
    );
    return {
      date: new Date().toISOString().split('T')[0],
      totalItems: items.length,
      items,
    };
  }

  @Post('practice/answer')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Submit practice answer and update SRS' })
  async submitPracticeAnswer(
    @CurrentUser() user: JwtUser,
    @Body() dto: SubmitPracticeAnswerDto
  ): Promise<unknown> {
    return this.grammarService.submitPracticeAnswer(
      user.userId,
      dto.itemId,
      dto.lessonId,
      dto.answer
    );
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get user grammar profile' })
  async getProfile(@CurrentUser() user: JwtUser): Promise<unknown> {
    return this.grammarService.getOrCreateProfile(user.userId);
  }

  @Put('profile')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Update user grammar profile' })
  async updateProfile(
    @CurrentUser() user: JwtUser,
    @Body() dto: UpdateGrammarProfileDto
  ): Promise<unknown> {
    return this.grammarService.updateProfile(user.userId, dto);
  }

  @Get('mistakes')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get user mistake statistics' })
  async getMistakes(@CurrentUser() user: JwtUser): Promise<unknown> {
    return this.grammarService.getMistakes(user.userId);
  }

  // ============================================
  // Admin Endpoints
  // ============================================

  @Post('topics')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Create a new grammar topic (Admin only)' })
  async createTopic(@Body() data: Prisma.GrammarTopicCreateInput): Promise<unknown> {
    return this.grammarService.createTopic(data);
  }

  @Put('topics/:id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Update a grammar topic (Admin only)' })
  async updateTopic(
    @Param('id') id: string,
    @Body() data: Prisma.GrammarTopicUpdateInput
  ): Promise<unknown> {
    return this.grammarService.updateTopic(id, data);
  }

  @Delete('topics/:id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Delete a grammar topic (Admin only)' })
  async deleteTopic(@Param('id') id: string): Promise<unknown> {
    return this.grammarService.deleteTopic(id);
  }

  @Post('lessons')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Create a new grammar lesson (Admin only)' })
  async createLesson(@Body() data: Prisma.GrammarLessonCreateInput): Promise<unknown> {
    return this.grammarService.createLesson(data);
  }

  @Put('lessons/:id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Update a grammar lesson (Admin only)' })
  async updateLesson(
    @Param('id') id: string,
    @Body() data: Prisma.GrammarLessonUpdateInput
  ): Promise<unknown> {
    return this.grammarService.updateLesson(id, data);
  }

  @Delete('lessons/:id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Delete a grammar lesson (Admin only)' })
  async deleteLesson(@Param('id') id: string): Promise<unknown> {
    return this.grammarService.deleteLesson(id);
  }

  @Post('practice-items')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Create a new practice item (Admin only)' })
  async createPracticeItem(@Body() data: Prisma.GrammarPracticeItemCreateInput): Promise<unknown> {
    return this.grammarService.createPracticeItem(data);
  }

  @Put('practice-items/:id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Update a practice item (Admin only)' })
  async updatePracticeItem(
    @Param('id') id: string,
    @Body() data: Prisma.GrammarPracticeItemUpdateInput
  ): Promise<unknown> {
    return this.grammarService.updatePracticeItem(id, data);
  }

  @Delete('practice-items/:id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Delete a practice item (Admin only)' })
  async deletePracticeItem(@Param('id') id: string): Promise<unknown> {
    return this.grammarService.deletePracticeItem(id);
  }
}
