import { AdminGuard } from '@/auth/guards/admin.guard';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import type { AuthenticatedRequest } from '@/common/types';
import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { ExercisesService } from './exercises.service';

@ApiTags('exercises')
@Controller('exercises')
export class ExercisesController {
  constructor(@Inject(ExercisesService) private readonly exercisesService: ExercisesService) {}

  @Get('lesson/:lessonId')
  @ApiOperation({ summary: 'Get exercises for a lesson' })
  async getExercisesByLesson(@Param('lessonId') lessonId: string) {
    return this.exercisesService.getExercisesByLesson(lessonId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get single exercise' })
  async getExercise(@Param('id') id: string) {
    return this.exercisesService.getExercise(id);
  }

  @Post(':id/submit')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Submit exercise answer' })
  async submitAnswer(
    @Req() req: AuthenticatedRequest,
    @Param('id') exerciseId: string,
    @Body() body: { answer: string | string[]; timeSpent?: number }
  ) {
    return this.exercisesService.submitAnswer(
      req.user.id,
      exerciseId,
      { answer: body.answer },
      body.timeSpent
    );
  }

  @Get('results/me')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get my exercise results' })
  @ApiQuery({ name: 'lessonId', required: false })
  async getMyResults(@Req() req: AuthenticatedRequest, @Query('lessonId') lessonId?: string) {
    return this.exercisesService.getUserResults(req.user.id, lessonId);
  }

  @Get('progress/:lessonId')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get lesson progress' })
  async getLessonProgress(@Req() req: AuthenticatedRequest, @Param('lessonId') lessonId: string) {
    return this.exercisesService.getLessonProgress(req.user.id, lessonId);
  }

  // ========== Admin Endpoints ==========

  @Post('lesson/:lessonId')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiOperation({ summary: 'Create exercise (Admin)' })
  async create(
    @Param('lessonId') lessonId: string,
    @Body() body: {
      type: string;
      question: string;
      instructions?: string;
      options?: unknown;
      correctAnswer: unknown;
      explanation?: string;
      points?: number;
      order?: number;
    }
  ) {
    return this.exercisesService.create(lessonId, body);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiOperation({ summary: 'Update exercise (Admin)' })
  async update(
    @Param('id') id: string,
    @Body() body: Partial<{
      type: string;
      question: string;
      instructions: string;
      options: unknown;
      correctAnswer: unknown;
      explanation: string;
      points: number;
      order: number;
    }>
  ) {
    return this.exercisesService.update(id, body);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiOperation({ summary: 'Delete exercise (Admin)' })
  async delete(@Param('id') id: string) {
    return this.exercisesService.delete(id);
  }
}
