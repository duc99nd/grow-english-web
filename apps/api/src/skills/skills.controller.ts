import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import { Body, Controller, Get, Inject, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import type { Prisma } from '@prisma/client';
import { SkillsService } from './skills.service';

@ApiTags('skills')
@Controller('skills')
export class SkillsController {
  constructor(@Inject(SkillsService) private readonly skillsService: SkillsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all skill lessons' })
  @ApiQuery({ name: 'skill', required: false })
  @ApiQuery({ name: 'level', required: false })
  async findAll(@Query('skill') skill?: string, @Query('level') level?: string) {
    return this.skillsService.findAll({ skill, level });
  }

  @Post()
  @UseGuards(JwtAuthGuard) // Assuming admin check is needed or at least auth
  @ApiOperation({ summary: 'Create a new skill lesson' })
  async create(@Body() data: Prisma.SkillLessonCreateInput) {
    return this.skillsService.create(data);
  }
}
