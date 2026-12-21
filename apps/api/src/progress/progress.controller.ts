import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import type { AuthenticatedRequest } from '@/common/types';
import { Body, Controller, Get, Inject, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ProgressService } from './progress.service';

@ApiTags('progress')
@Controller('progress')
@UseGuards(JwtAuthGuard)
export class ProgressController {
  constructor(@Inject(ProgressService) private readonly progressService: ProgressService) {}

  @Get()
  @ApiOperation({ summary: 'Get user progress' })
  async getUserProgress(@Req() req: AuthenticatedRequest, @Query('userId') userId?: string) {
    // If admin wants to see other's progress, logic needed. For now default to self or query param if provided (and assumed valid)
    const targetUserId = userId || req.user.id;
    return this.progressService.getUserProgress(targetUserId);
  }

  @Post()
  @ApiOperation({ summary: 'Create or update progress' })
  async upsertProgress(
    @Req() req: AuthenticatedRequest,
    @Body() body: { lessonId: string; completed: boolean; score?: number; timeSpent?: number }
  ) {
    return this.progressService.upsertProgress(req.user.id, body);
  }
}
