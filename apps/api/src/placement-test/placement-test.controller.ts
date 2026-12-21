import { Body, Controller, Get, Inject, Param, Post, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../auth/guards/optional-jwt-auth.guard';
import type { SubmitAnswerDto } from './dto/placement-test.dto';
import { PlacementTestService } from './placement-test.service';

@ApiTags('Placement Test')
@Controller('placement-test')
export class PlacementTestController {
  constructor(
    @Inject(PlacementTestService) private readonly placementTestService: PlacementTestService
  ) {}

  @Post('start')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Start a new placement test (User or Guest)' })
  @ApiResponse({ status: 201, description: 'Test started successfully' })
  async startTest(@Request() req: { user?: { id: string } }) {
    return this.placementTestService.startTest(req.user?.id);
  }

  @Post(':testId/submit')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Submit an answer to the placement test' })
  @ApiResponse({ status: 200, description: 'Answer submitted successfully' })
  async submitAnswer(
    @Param('testId') testId: string,
    @Request() req: { user?: { id: string } },
    @Body() dto: SubmitAnswerDto
  ) {
    return this.placementTestService.submitAnswer(testId, dto.questionId, dto.answer, req.user?.id);
  }

  @Get(':testId/result')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get placement test result' })
  @ApiResponse({ status: 200, description: 'Result retrieved successfully' })
  async getResult(@Param('testId') testId: string, @Request() req: { user?: { id: string } }) {
    return this.placementTestService.getResult(testId, req.user?.id);
  }

  @Post(':testId/claim')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Claim an anonymous test result for current user' })
  @ApiResponse({ status: 200, description: 'Test result claimed successfully' })
  async claimResult(@Param('testId') testId: string, @Request() req: { user: { id: string } }) {
    return this.placementTestService.claimResult(testId, req.user.id);
  }

  @Get('attempts')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get user placement test attempts' })
  @ApiResponse({ status: 200, description: 'Attempts retrieved successfully' })
  async getUserAttempts(@Request() req: { user: { id: string } }) {
    return this.placementTestService.getUserAttempts(req.user.id);
  }
}
