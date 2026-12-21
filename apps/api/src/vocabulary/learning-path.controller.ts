import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import type { AuthenticatedRequest } from '@/common/types';
import type {
  UserLearningPath,
  VocabularyEntry,
  VocabularySet,
  VocabularySetItem,
} from '@english-learning/database';
import { Body, Controller, Get, Inject, Param, Post, Put, Req, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { LearningPathService } from './learning-path.service';

@ApiTags('learning-paths')
@Controller('learning-paths')
@UseGuards(JwtAuthGuard)
export class LearningPathController {
  constructor(
    @Inject(LearningPathService) private readonly learningPathService: LearningPathService
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get all user learning paths' })
  async getAllPaths(@Req() req: AuthenticatedRequest): Promise<
    (UserLearningPath & {
      set: VocabularySet & {
        _count: { items: number };
      };
    })[]
  > {
    return this.learningPathService.getAllUserPaths(req.user.id);
  }

  @Get(':setId')
  @ApiOperation({ summary: 'Get learning path for specific set' })
  async getPath(
    @Req() req: AuthenticatedRequest,
    @Param('setId') setId: string
  ): Promise<
    | (UserLearningPath & {
        set: VocabularySet & {
          _count: { items: number };
        };
      })
    | null
  > {
    return this.learningPathService.getUserLearningPath(req.user.id, setId);
  }

  @Post(':setId/start')
  @ApiOperation({ summary: 'Start or continue learning a set' })
  async startPath(
    @Req() req: AuthenticatedRequest,
    @Param('setId') setId: string
  ): Promise<
    UserLearningPath & {
      set: VocabularySet & { items: (VocabularySetItem & { entry: VocabularyEntry })[] };
    }
  > {
    return this.learningPathService.startOrContinuePath(req.user.id, setId);
  }

  @Put(':setId/progress')
  @ApiOperation({ summary: 'Update learning progress' })
  async updateProgress(
    @Req() req: AuthenticatedRequest,
    @Param('setId') setId: string,
    @Body() body: { itemIndex: number; isCorrect: boolean }
  ) {
    return this.learningPathService.updateProgress(
      req.user.id,
      setId,
      body.itemIndex,
      body.isCorrect
    );
  }

  @Post(':setId/reset')
  @ApiOperation({ summary: 'Reset learning path' })
  async resetPath(@Req() req: AuthenticatedRequest, @Param('setId') setId: string) {
    return this.learningPathService.resetPath(req.user.id, setId);
  }
}
