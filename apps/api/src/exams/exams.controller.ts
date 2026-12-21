import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import type { Prisma } from '@english-learning/database';
import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  NotFoundException,
  Param,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { ExamsService } from './exams.service';

@ApiTags('exams')
@Controller('exams')
export class ExamsController {
  constructor(@Inject(ExamsService) private readonly examsService: ExamsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all exams' })
  @ApiQuery({ name: 'type', required: false })
  @ApiQuery({ name: 'level', required: false })
  async findAll(@Query('type') type?: string, @Query('level') level?: string): Promise<unknown> {
    const [exams, stats] = await Promise.all([
      this.examsService.findAll({ type, level }),
      this.examsService.getStats(),
    ]);
    return { exams, stats };
  }

  @Get('stats')
  async getStats(): Promise<unknown> {
    return this.examsService.getStats();
  }

  @Get('my-results')
  @UseGuards(JwtAuthGuard)
  async getMyResults(@Req() req: { user: { id: string } }): Promise<unknown> {
    return this.examsService.getUserResults(req.user.id);
  }

  @Get(':slug')
  async findOne(@Param('slug') slug: string): Promise<unknown> {
    const exam = await this.examsService.findBySlug(slug);
    if (!exam) throw new NotFoundException('Exam not found');
    return exam;
  }

  @Post(':id/submit')
  @UseGuards(JwtAuthGuard)
  async submit(
    @Param('id') id: string,
    @Body() body: { answers: Record<string, string>; score: number; totalScore: number },
    @Req() req: { user: { id: string } }
  ): Promise<unknown> {
    return this.examsService.submitResult(
      req.user.id,
      id,
      body.answers,
      body.score,
      body.totalScore
    );
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@Body() data: Prisma.ExamCreateInput): Promise<unknown> {
    return this.examsService.create(data);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  async update(@Param('id') id: string, @Body() data: Prisma.ExamUpdateInput): Promise<unknown> {
    return this.examsService.update(id, data);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async delete(@Param('id') id: string): Promise<unknown> {
    return this.examsService.delete(id);
  }
}
