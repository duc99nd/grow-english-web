import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import { CurrentUser } from '@/common/decorators/current-user.decorator';
import { RateLimitService } from '@/common/rate-limit.service';
import {
  Body,
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Inject,
  Ip,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { CheckTextDto, RecordMistakeDto } from './dto/writing.dto';
import { LanguageToolService } from './languagetool.service';
import { WritingService } from './writing.service';

interface JwtUser {
  userId: string;
  email: string;
}

@ApiTags('writing')
@Controller('writing')
export class WritingController {
  constructor(
    @Inject(WritingService) private readonly writingService: WritingService,
    @Inject(LanguageToolService) private readonly languageToolService: LanguageToolService,
    @Inject(RateLimitService) private readonly rateLimitService: RateLimitService
  ) {}

  @Post('check')
  @ApiOperation({ summary: 'Check text for grammar, spelling, and punctuation errors' })
  async checkText(@Body() dto: CheckTextDto, @Ip() ip: string, @CurrentUser() user?: JwtUser) {
    try {
      // Rate limiting: Guest 30/day by IP, User 200/day by userId
      const isUser = Boolean(user?.userId);
      const key = isUser ? `user:${user?.userId}` : `ip:${ip}`;
      const limit = isUser ? 200 : 30;
      const hit = this.rateLimitService.checkAndIncrement('writing:check', key, limit);
      if (!hit.allowed) {
        throw new HttpException(
          `Rate limit exceeded. Try again after ${hit.resetAt}`,
          HttpStatus.TOO_MANY_REQUESTS
        );
      }

      const result = await this.writingService.checkText(dto.text, dto.language);

      return result;
    } catch (_error) {
      throw new HttpException(
        'Failed to check text. Please try again.',
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Post('mistakes')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Record a grammar mistake for learning purposes' })
  async recordMistake(@CurrentUser() user: JwtUser, @Body() dto: RecordMistakeDto) {
    await this.writingService.recordMistake(user.userId, dto.ruleId, dto.category, dto.lessonId);

    return { success: true };
  }

  @Get('health')
  @ApiOperation({ summary: 'Check LanguageTool service health' })
  async healthCheck() {
    const isHealthy = await this.languageToolService.healthCheck();

    if (!isHealthy) {
      throw new HttpException(
        'LanguageTool service is unavailable',
        HttpStatus.SERVICE_UNAVAILABLE
      );
    }

    return { status: 'ok', service: 'LanguageTool' };
  }
}
