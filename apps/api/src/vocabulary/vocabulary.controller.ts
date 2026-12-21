import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import type { AuthenticatedRequest } from '@/common/types';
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
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { VocabularyService } from './vocabulary.service';

@ApiTags('vocabulary')
@Controller('vocabulary')
export class VocabularyController {
  constructor(@Inject(VocabularyService) private readonly vocabularyService: VocabularyService) {}

  @Post('sets/:slug/start')
  @UseGuards(JwtAuthGuard)
  async startSet(@Param('slug') slug: string, @Req() req: AuthenticatedRequest) {
    return this.vocabularyService.startSet(slug, req.user.id);
  }

  @Get('sets/:slug/progress')
  @UseGuards(JwtAuthGuard)
  async getSetProgress(@Param('slug') slug: string, @Req() req: AuthenticatedRequest) {
    return this.vocabularyService.getSetProgress(slug, req.user.id);
  }

  @Put('sets/:slug/progress')
  @UseGuards(JwtAuthGuard)
  async updateSetProgress(
    @Param('slug') slug: string,
    @Req() req: AuthenticatedRequest,
    @Body() body: { currentItemIndex: number }
  ) {
    return this.vocabularyService.updateSetProgress(slug, req.user.id, body);
  }

  @Get()
  @ApiOperation({ summary: 'Get all vocabulary sets' })
  @ApiQuery({ name: 'level', required: false })
  @ApiQuery({ name: 'category', required: false })
  @ApiQuery({ name: 'search', required: false })
  async findAll(
    @Query('level') level?: string,
    @Query('category') category?: string,
    @Query('search') search?: string
  ): Promise<unknown> {
    const [sets, stats] = await Promise.all([
      this.vocabularyService.findAllSets({ level, category, search }),
      this.vocabularyService.getStats(),
    ]);
    return { sets, stats };
  }

  @Get('review')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get words due for review today' })
  async getReviewWords(@Req() req: AuthenticatedRequest) {
    const [words, stats] = await Promise.all([
      this.vocabularyService.getWordsForReview(req.user.id),
      this.vocabularyService.getReviewStats(req.user.id),
    ]);
    return { words, stats };
  }

  @Get('user-stats')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get user vocabulary statistics' })
  async getUserStats(@Req() req: AuthenticatedRequest) {
    return this.vocabularyService.getUserStats(req.user.id);
  }

  @Get('stats')
  async getStats(): Promise<unknown> {
    return this.vocabularyService.getStats();
  }

  @Get('word-of-day')
  @ApiOperation({ summary: 'Get word of the day' })
  async getWordOfTheDay() {
    return this.vocabularyService.getWordOfTheDay();
  }

  @Get(':slug')
  async findOne(@Param('slug') slug: string): Promise<unknown> {
    const set = await this.vocabularyService.findSetBySlug(slug);
    if (!set) throw new NotFoundException('Vocabulary set not found');
    return set;
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@Body() data: Prisma.VocabularySetCreateInput): Promise<unknown> {
    return this.vocabularyService.createSet(data);
  }

  @Post('progress')
  @UseGuards(JwtAuthGuard)
  async recordProgress(
    @Req() req: AuthenticatedRequest,
    @Body() body: { entryId: string; isCorrect: boolean }
  ) {
    return this.vocabularyService.updateWordProgress(req.user.id, body.entryId, body.isCorrect);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  async update(
    @Param('id') id: string,
    @Body() data: Prisma.VocabularySetUpdateInput
  ): Promise<unknown> {
    return this.vocabularyService.updateSet(id, data);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async delete(@Param('id') id: string): Promise<unknown> {
    return this.vocabularyService.deleteSet(id);
  }
}
