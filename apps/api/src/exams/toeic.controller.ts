import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import type { AuthenticatedRequest } from '@/common/types';
import { Body, Controller, Get, Inject, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { ToeicService } from './toeic.service';

@ApiTags('toeic')
@Controller('exams/toeic')
export class ToeicController {
  constructor(@Inject(ToeicService) private readonly toeicService: ToeicService) {}

  @Get()
  @ApiOperation({ summary: 'Get all TOEIC tests' })
  @ApiQuery({ name: 'level', required: false })
  async findAll(@Query('level') level?: string) {
    return this.toeicService.findAll({ level });
  }

  @Get(':slug')
  @ApiOperation({ summary: 'Get TOEIC test overview by slug' })
  async findBySlug(@Param('slug') slug: string) {
    return this.toeicService.findBySlug(slug);
  }

  @Get(':id/take')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get full test for taking exam' })
  async getFullTest(@Param('id') id: string) {
    return this.toeicService.getFullTest(id);
  }

  @Get(':id/section/:sectionId')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get single section with questions' })
  async getSection(@Param('id') examId: string, @Param('sectionId') sectionId: string) {
    return this.toeicService.getSection(examId, sectionId);
  }

  @Post(':id/submit')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Submit TOEIC test answers' })
  async submitTest(
    @Req() req: AuthenticatedRequest,
    @Param('id') examId: string,
    @Body() body: { answers: Record<string, string>; timeSpent: number }
  ) {
    return this.toeicService.submitTest(req.user.id, examId, body);
  }

  @Get('results/me')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get my TOEIC results' })
  async getMyResults(@Req() req: AuthenticatedRequest) {
    return this.toeicService.getUserResults(req.user.id);
  }

  @Get('results/:resultId')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get detailed result' })
  async getResultDetail(@Req() req: AuthenticatedRequest, @Param('resultId') resultId: string) {
    return this.toeicService.getResultDetail(resultId, req.user.id);
  }
}
