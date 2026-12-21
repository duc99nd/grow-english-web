import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import type { Prisma } from '@english-learning/database';
import { Body, Controller, Get, Inject, Param, Post, Put, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { VocabularyService } from './vocabulary.service';

@ApiTags('admin-vocabulary')
@Controller('admin/vocabulary')
@UseGuards(JwtAuthGuard)
export class AdminVocabularyController {
  constructor(@Inject(VocabularyService) private readonly vocabularyService: VocabularyService) {}

  @Get('sets')
  @ApiOperation({ summary: 'Get all vocabulary sets (including drafts)' })
  async getAllSets() {
    return this.vocabularyService.findAllSetsAdmin();
  }

  @Post('sets')
  @ApiOperation({ summary: 'Create new vocabulary set' })
  async createSet(@Body() data: Prisma.VocabularySetCreateInput) {
    return this.vocabularyService.createSet(data);
  }

  @Put('sets/:id/publish')
  @ApiOperation({ summary: 'Publish/unpublish vocabulary set' })
  async togglePublish(@Param('id') id: string, @Body() body: { published: boolean }) {
    return this.vocabularyService.updateSet(id, { published: body.published });
  }

  @Post('entries')
  @ApiOperation({ summary: 'Create new vocabulary entry' })
  async createEntry(@Body() data: Prisma.VocabularyEntryCreateInput) {
    return this.vocabularyService.createEntry(data);
  }

  @Post('set-items')
  @ApiOperation({ summary: 'Add item to set' })
  async createSetItem(@Body() data: Prisma.VocabularySetItemCreateInput) {
    return this.vocabularyService.createSetItem(data);
  }
}
