import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import type { AuthenticatedRequest } from '@/common/types';
import { Body, Controller, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import type { GameType, LeaderboardPeriod } from '@prisma/client';
// biome-ignore lint/style/useImportType: NestJS DI
import { GamesService } from './games.service';

interface SubmitGameResultBody {
  gameType: GameType;
  score: number;
  timeSpent: number;
  accuracy?: number;
  streak?: number;
  wordCount: number;
  correctCount: number;
  wrongCount: number;
  difficulty?: string;
  setId?: string;
  categorySlug?: string;
}

@ApiTags('games')
@Controller('games')
@UseGuards(JwtAuthGuard)
export class GamesController {
  constructor(private readonly gamesService: GamesService) {}

  @Post('submit')
  @ApiOperation({ summary: 'Submit game result and earn rewards' })
  async submitResult(@Req() req: AuthenticatedRequest, @Body() body: SubmitGameResultBody) {
    return this.gamesService.submitGameResult(req.user.id, body);
  }

  @Get('leaderboard/:period')
  @ApiOperation({ summary: 'Get leaderboard for a specific period' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'offset', required: false, type: Number })
  async getLeaderboard(
    @Param('period') period: LeaderboardPeriod,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string
  ) {
    return this.gamesService.getLeaderboard({
      period,
      limit: limit ? Number.parseInt(limit, 10) : 50,
      offset: offset ? Number.parseInt(offset, 10) : 0,
    });
  }

  @Get('leaderboard/:period/rank')
  @ApiOperation({ summary: 'Get current user rank in leaderboard' })
  async getUserRank(@Req() req: AuthenticatedRequest, @Param('period') period: LeaderboardPeriod) {
    return this.gamesService.getUserRank(req.user.id, period);
  }

  @Get('history')
  @ApiOperation({ summary: 'Get user game history' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getHistory(@Req() req: AuthenticatedRequest, @Query('limit') limit?: string) {
    return this.gamesService.getUserGameHistory(
      req.user.id,
      limit ? Number.parseInt(limit, 10) : 20
    );
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get user game statistics' })
  async getStats(@Req() req: AuthenticatedRequest) {
    return this.gamesService.getUserGameStats(req.user.id);
  }
}
