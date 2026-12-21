import { RequirePermissions } from '@/auth/decorators/require-permissions.decorator';
import { AdminGuard } from '@/auth/guards/admin.guard';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '@/auth/guards/permissions.guard';
import { AdminPermission } from '@/auth/permissions';
import { CurrentUser } from '@/common/decorators/current-user.decorator';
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
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { CoursesService } from './courses.service';
import type { UpdateProgressDto } from './dto/update-progress.dto';
import { LessonProgressService } from './lesson-progress.service';
import { VideoService } from './video.service';

interface JwtPayload {
  sub: string;
  email: string;
}

@ApiTags('courses')
@Controller('courses')
export class CoursesController {
  constructor(
    @Inject(CoursesService) private readonly coursesService: CoursesService,
    @Inject(VideoService) private readonly videoService: VideoService,
    @Inject(LessonProgressService) private readonly lessonProgressService: LessonProgressService
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get all published courses' })
  @ApiQuery({ name: 'level', required: false })
  @ApiQuery({ name: 'category', required: false })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'skip', required: false, type: Number })
  @ApiQuery({ name: 'take', required: false, type: Number })
  async findAll(
    @Query('level') level?: string,
    @Query('category') category?: string,
    @Query('search') search?: string,
    @Query('skip') skip?: string,
    @Query('take') take?: string
  ) {
    const where: Record<string, unknown> = {};

    if (level && level !== 'all') {
      where.level = level.toUpperCase();
    }
    if (category) {
      where.category = category;
    }
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [courses, total] = await Promise.all([
      this.coursesService.findAll({
        skip: skip ? Number.parseInt(skip) : undefined,
        take: take ? Number.parseInt(take) : undefined,
        where,
      }),
      this.coursesService.count(where),
    ]);

    return { courses, total };
  }

  @Get(':slug')
  @ApiOperation({ summary: 'Get course by slug' })
  async findOne(@Param('slug') slug: string) {
    const course = await this.coursesService.findOne(slug);
    if (!course) {
      throw new NotFoundException('Course not found');
    }
    return course;
  }

  // ==========================================
  // Learning Endpoints (Authenticated)
  // ==========================================

  @Get(':slug/learn')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get course with user progress for learning page' })
  async getCourseForLearning(@Param('slug') slug: string, @CurrentUser() user: JwtPayload) {
    return this.coursesService.findOneWithProgress(slug, user.sub);
  }

  @Post(':slug/enroll')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Enroll in a course' })
  async enroll(@Param('slug') slug: string, @CurrentUser() user: JwtPayload) {
    const course = await this.coursesService.findOne(slug);
    if (!course) {
      throw new NotFoundException('Course not found');
    }
    return this.coursesService.enrollUser(course.id, user.sub);
  }

  @Get(':slug/lessons/:lessonId/video-url')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get signed video URL for a lesson' })
  async getVideoUrl(@Param('lessonId') lessonId: string, @CurrentUser() user: JwtPayload) {
    return this.videoService.generateSignedUrl(lessonId, user.sub);
  }

  @Post(':slug/lessons/:lessonId/progress')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Update lesson watch progress' })
  async updateProgress(
    @Param('lessonId') lessonId: string,
    @CurrentUser() user: JwtPayload,
    @Body() dto: UpdateProgressDto
  ) {
    return this.lessonProgressService.updateProgress(user.sub, lessonId, dto);
  }

  @Post(':slug/lessons/:lessonId/complete')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Mark lesson as complete' })
  async markComplete(@Param('lessonId') lessonId: string, @CurrentUser() user: JwtPayload) {
    await this.lessonProgressService.markComplete(user.sub, lessonId);
    return { success: true };
  }

  // ==========================================
  // Admin Endpoints
  // ==========================================

  @Post()
  @UseGuards(JwtAuthGuard, AdminGuard, PermissionsGuard)
  @RequirePermissions(AdminPermission.COURSES_WRITE)
  @ApiOperation({ summary: 'Create a new course (Admin only)' })
  async create(@Body() data: Prisma.CourseCreateInput) {
    return this.coursesService.create(data);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, AdminGuard, PermissionsGuard)
  @RequirePermissions(AdminPermission.COURSES_WRITE)
  @ApiOperation({ summary: 'Update a course (Admin only)' })
  async update(@Param('id') id: string, @Body() data: Prisma.CourseUpdateInput) {
    return this.coursesService.update(id, data);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, AdminGuard, PermissionsGuard)
  @RequirePermissions(AdminPermission.COURSES_DELETE)
  @ApiOperation({ summary: 'Delete a course (Admin only)' })
  async delete(@Param('id') id: string) {
    return this.coursesService.delete(id);
  }

  @Post('admin/upload-signature')
  @UseGuards(JwtAuthGuard, AdminGuard, PermissionsGuard)
  @RequirePermissions(AdminPermission.COURSES_WRITE)
  @ApiOperation({ summary: 'Get signature for direct video upload (Admin only)' })
  async getUploadSignature() {
    return this.videoService.generateUploadSignature();
  }
}
