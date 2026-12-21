import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import type { AuthenticatedRequest } from '@/common/types';
import { BadRequestException, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { QuestPeriod } from '@prisma/client';
// biome-ignore lint/style/useImportType: NestJS DI
import { QuestsService } from './quests.service';

@ApiTags('quests')
@Controller('quests')
@UseGuards(JwtAuthGuard)
export class QuestsController {
  constructor(private readonly questsService: QuestsService) {}

  @Get(':period')
  @ApiOperation({ summary: 'Get quests for a period with user progress' })
  async getQuests(@Req() req: AuthenticatedRequest, @Param('period') period: QuestPeriod) {
    return this.questsService.getQuestsWithProgress(req.user.id, period);
  }

  @Post(':questId/claim')
  @ApiOperation({ summary: 'Claim reward for a completed quest' })
  async claimReward(@Req() req: AuthenticatedRequest, @Param('questId') questId: string) {
    try {
      return await this.questsService.claimQuestReward(req.user.id, questId);
    } catch (error) {
      throw new BadRequestException((error as Error).message);
    }
  }
}
