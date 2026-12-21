import type { AuthenticatedRequest } from '@/common/types';
import { Controller, Get, Post, Query, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
// biome-ignore lint/style/useImportType: NestJS DI requires value imports
import { GamificationService } from './gamification.service';

@Controller('gamification')
@UseGuards(JwtAuthGuard)
export class GamificationController {
  constructor(private readonly gamificationService: GamificationService) {}

  @Get('stats')
  async getStats(@Req() req: AuthenticatedRequest) {
    return this.gamificationService.getUserStats(req.user.id);
  }

  @Get('badges')
  async getBadges(@Req() req: AuthenticatedRequest) {
    return this.gamificationService.getUserBadges(req.user.id);
  }

  @Get('activity-calendar')
  async getActivityCalendar(@Req() req: AuthenticatedRequest, @Query('days') days?: string) {
    const numDays = days ? Number.parseInt(days, 10) : 365;
    return this.gamificationService.getActivityCalendar(req.user.id, numDays);
  }

  @Post('check-in')
  async dailyCheckIn(@Req() req: AuthenticatedRequest) {
    return this.gamificationService.dailyCheckIn(req.user.id);
  }

  @Post('streak-freeze')
  async useStreakFreeze(@Req() req: AuthenticatedRequest) {
    return this.gamificationService.useStreakFreeze(req.user.id);
  }
}
