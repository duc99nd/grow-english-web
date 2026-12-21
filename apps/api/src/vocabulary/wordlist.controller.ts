import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import type { AuthenticatedRequest } from '@/common/types';
import type {
  Prisma,
  UserWordlist,
  UserWordlistItem,
  VocabularyEntry,
} from '@english-learning/database';
import { Body, Controller, Delete, Get, Inject, Param, Post, Req, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { WordlistService } from './wordlist.service';

@ApiTags('wordlists')
@Controller('wordlists')
@UseGuards(JwtAuthGuard)
export class WordlistController {
  constructor(@Inject(WordlistService) private readonly wordlistService: WordlistService) {}

  @Get()
  @ApiOperation({ summary: 'Get user wordlists' })
  async getUserWordlists(@Req() req: AuthenticatedRequest) {
    return this.wordlistService.getUserWordlists(req.user.id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new wordlist' })
  async createWordlist(@Req() req: AuthenticatedRequest, @Body() body: { name: string }) {
    return this.wordlistService.createWordlist(req.user.id, body.name);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get wordlist with words' })
  async getWordlist(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string
  ): Promise<UserWordlist & { items: (UserWordlistItem & { entry: VocabularyEntry })[] }> {
    return this.wordlistService.getWordlistWithWords(req.user.id, id);
  }

  @Post(':id/words')
  @ApiOperation({ summary: 'Add word to wordlist' })
  async addWord(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() body: { entryId: string }
  ) {
    return this.wordlistService.addWordToList(req.user.id, id, body.entryId);
  }

  @Delete(':id/words/:entryId')
  @ApiOperation({ summary: 'Remove word from wordlist' })
  async removeWord(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Param('entryId') entryId: string
  ): Promise<Prisma.BatchPayload> {
    return this.wordlistService.removeWordFromList(req.user.id, id, entryId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete wordlist' })
  async deleteWordlist(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.wordlistService.deleteWordlist(req.user.id, id);
  }

  // Phase 8: Social Features
  @Post(':id/share')
  @ApiOperation({ summary: 'Generate share link for wordlist' })
  async shareWordlist(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.wordlistService.shareWordlist(req.user.id, id);
  }

  @Get(':id/export')
  @ApiOperation({ summary: 'Export wordlist as JSON' })
  async exportWordlist(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.wordlistService.exportWordlist(req.user.id, id);
  }

  @Get('shared/:code')
  @ApiOperation({ summary: 'Get shared wordlist by code' })
  async getSharedWordlist(@Param('code') code: string) {
    return this.wordlistService.getSharedWordlist(code);
  }

  @Get('community/popular')
  @ApiOperation({ summary: 'Get popular public wordlists' })
  async getPublicWordlists() {
    return this.wordlistService.getPublicWordlists();
  }

  @Post('clone/:code')
  @ApiOperation({ summary: 'Clone a shared wordlist' })
  async cloneWordlist(@Req() req: AuthenticatedRequest, @Param('code') code: string) {
    return this.wordlistService.cloneWordlist(req.user.id, code);
  }
}
