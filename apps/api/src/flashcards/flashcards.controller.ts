import type { AuthenticatedRequest } from '@/common/types';
import type { UserWordProgress, VocabularyEntry } from '@english-learning/database';
import { Body, Controller, Get, Inject, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { FlashcardsService } from './flashcards.service';

@Controller('flashcards')
@UseGuards(JwtAuthGuard)
export class FlashcardsController {
  constructor(@Inject(FlashcardsService) private readonly flashcardsService: FlashcardsService) {}

  @Get('due')
  async getDueCards(
    @Req() req: AuthenticatedRequest,
    @Query('limit') limit: string
  ): Promise<(UserWordProgress & { entry: VocabularyEntry })[]> {
    const userId = req.user.id;
    return this.flashcardsService.getDueCards(userId, limit ? Number.parseInt(limit) : 20);
  }

  @Get('new')
  async getNewCards(
    @Req() req: AuthenticatedRequest,
    @Query('setId') setId: string,
    @Query('limit') limit: string
  ): Promise<VocabularyEntry[]> {
    const userId = req.user.id;
    if (!setId) return [];
    return this.flashcardsService.getNewCards(userId, setId, limit ? Number.parseInt(limit) : 10);
  }

  @Post('review')
  async reviewCard(
    @Req() req: AuthenticatedRequest,
    @Body() body: { entryId: string; quality: number }
  ): Promise<UserWordProgress> {
    const userId = req.user.id;
    return this.flashcardsService.reviewCard(userId, body.entryId, body.quality);
  }

  @Get()
  async findAll(@Req() req: AuthenticatedRequest): Promise<UserWordProgress[]> {
    return this.flashcardsService.findAll(req.user.id);
  }

  @Post()
  async addCard(
    @Req() req: AuthenticatedRequest,
    @Body() body: { vocabularyId: string }
  ): Promise<UserWordProgress> {
    return this.flashcardsService.addCard(req.user.id, body.vocabularyId);
  }

  @Get('progress/:setId')
  async getProgress(
    @Req() req: AuthenticatedRequest,
    @Param('setId') setId: string
  ): Promise<{ total: number; learnt: number; mastered: number; percentage: number }> {
    const userId = req.user.id;
    return this.flashcardsService.getSetProgress(userId, setId);
  }
}
