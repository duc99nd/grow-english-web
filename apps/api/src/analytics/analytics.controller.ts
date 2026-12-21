import { AdminGuard } from '@/auth/guards/admin.guard';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import type { AuthenticatedRequest } from '@/common/types';
import { Controller, Get, Inject, Query, Req, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';

@ApiTags('analytics')
@Controller('analytics')
export class AnalyticsController {
  constructor(@Inject(AnalyticsService) private readonly analyticsService: AnalyticsService) {}

  // ============================================
  // Admin Endpoints
  // ============================================

  @Get('admin/overview')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiOperation({ summary: 'Get admin dashboard overview stats' })
  async getAdminOverview() {
    return this.analyticsService.getAdminOverview();
  }

  @Get('admin/activity')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiOperation({ summary: 'Get recent platform activity' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getRecentActivity(@Query('limit') limit?: string) {
    const limitNum = limit ? Number.parseInt(limit, 10) : 10;
    return this.analyticsService.getRecentActivity(limitNum);
  }

  @Get('admin/users/level-distribution')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiOperation({ summary: 'Get user distribution by level' })
  async getUsersByLevel() {
    return this.analyticsService.getUsersByLevel();
  }

  @Get('admin/users/daily-active')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiOperation({ summary: 'Get daily active users for chart' })
  @ApiQuery({ name: 'days', required: false, type: Number })
  async getDailyActiveUsers(@Query('days') days?: string) {
    const daysNum = days ? Number.parseInt(days, 10) : 7;
    return this.analyticsService.getDailyActiveUsers(daysNum);
  }

  @Get('admin/courses/top')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiOperation({ summary: 'Get top performing courses' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getTopCourses(@Query('limit') limit?: string) {
    const limitNum = limit ? Number.parseInt(limit, 10) : 5;
    return this.analyticsService.getTopCourses(limitNum);
  }

  // ============================================
  // User Endpoints
  // ============================================

  @Get('user/stats')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get current user learning stats' })
  async getUserStats(@Req() req: AuthenticatedRequest) {
    return this.analyticsService.getUserStats(req.user.id);
  }

  @Get('user/progress')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get current user learning progress' })
  async getUserProgress(@Req() req: AuthenticatedRequest) {
    return this.analyticsService.getUserProgress(req.user.id);
  }
}
