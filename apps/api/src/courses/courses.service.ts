import { prisma } from '@english-learning/database';
import type { Prisma } from '@english-learning/database';
import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';

export interface LessonWithProgress {
  id: string;
  title: string;
  titleVi: string | null;
  description: string | null;
  order: number;
  duration: number;
  type: string;
  isFree: boolean;
  videoThumbnail: string | null;
  sectionTitle: string | null;
  sectionOrder: number;
  progress?:
    | {
        watchedSeconds: number;
        completed: boolean;
      }
    | Array<{
        watchedSeconds: number;
        completed: boolean;
      }>
    | null;
}

export interface SectionWithLessons {
  title: string;
  order: number;
  lessons: LessonWithProgress[];
  completedCount: number;
  totalDuration: number;
}

@Injectable()
export class CoursesService {
  async findAll(params: {
    skip?: number;
    take?: number;
    where?: Prisma.CourseWhereInput;
    orderBy?: Prisma.CourseOrderByWithRelationInput;
  }) {
    const { skip, take, where, orderBy } = params;
    return prisma.course.findMany({
      skip,
      take,
      where: { ...where, published: true, status: 'PUBLISHED' },
      orderBy: orderBy || { order: 'asc' },
      include: {
        _count: {
          select: { lessons: true },
        },
        instructor: {
          select: { id: true, name: true, image: true },
        },
      },
    });
  }

  async findOne(slug: string) {
    return prisma.course.findUnique({
      where: { slug },
      include: {
        lessons: {
          where: { published: true },
          orderBy: [{ sectionOrder: 'asc' }, { order: 'asc' }],
          select: {
            id: true,
            title: true,
            titleVi: true,
            description: true,
            order: true,
            duration: true,
            type: true,
            isFree: true,
            videoThumbnail: true,
            sectionTitle: true,
            sectionOrder: true,
            transcript: true,
            notes: true,
            // exerciseConfig: true, // Will enable when Exercise feature maps to this field
          },
        },
        instructor: {
          select: { id: true, name: true, image: true },
        },
        _count: {
          select: { reviews: true },
        },
      },
    });
  }

  /**
   * Get course with user's progress for learning page
   */
  async findOneWithProgress(slug: string, userId: string) {
    const course = await prisma.course.findUnique({
      where: { slug },
      include: {
        lessons: {
          where: { published: true },
          orderBy: [{ sectionOrder: 'asc' }, { order: 'asc' }],
          select: {
            id: true,
            title: true,
            titleVi: true,
            description: true,
            order: true,
            duration: true,
            type: true,
            isFree: true,
            videoThumbnail: true,
            sectionTitle: true,
            sectionOrder: true,
            progress: {
              where: { userId },
              select: { watchedSeconds: true, completed: true },
            },
          },
        },
        instructor: {
          select: { id: true, name: true, image: true },
        },
        courseEnrollments: {
          where: { userId },
          select: {
            progress: true,
            completedLessons: true,
            currentLessonId: true,
            enrolledAt: true,
          },
        },
      },
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    // Check enrollment
    const enrollment = course.courseEnrollments[0] || null;
    const isEnrolled = !!enrollment;

    // Group lessons by section
    const sections = this.groupLessonsBySection(course.lessons, userId);

    // Calculate overall progress
    const totalLessons = course.lessons.length;
    const completedLessons = course.lessons.filter(
      (l) => l.progress && l.progress.length > 0 && l.progress[0].completed
    ).length;

    return {
      ...course,
      courseEnrollments: undefined, // Remove raw enrollments
      isEnrolled,
      enrollment,
      sections,
      progress: {
        completedLessons,
        totalLessons,
        percent: totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0,
      },
    };
  }

  /**
   * Enroll a user in a course
   */
  async enrollUser(courseId: string, userId: string) {
    // Check if already enrolled
    const existing = await prisma.courseEnrollment.findUnique({
      where: {
        userId_courseId: { userId, courseId },
      },
    });

    if (existing) {
      throw new ConflictException('Already enrolled in this course');
    }

    // Get first lesson for current lesson
    const firstLesson = await prisma.courseLesson.findFirst({
      where: { courseId, published: true },
      orderBy: [{ sectionOrder: 'asc' }, { order: 'asc' }],
      select: { id: true },
    });

    return prisma.courseEnrollment.create({
      data: {
        userId,
        courseId,
        currentLessonId: firstLesson?.id,
      },
    });
  }

  /**
   * Check if user is enrolled in course
   */
  async isUserEnrolled(courseId: string, userId: string): Promise<boolean> {
    const enrollment = await prisma.courseEnrollment.findUnique({
      where: {
        userId_courseId: { userId, courseId },
      },
    });
    return !!enrollment;
  }

  async count(where?: Prisma.CourseWhereInput) {
    return prisma.course.count({
      where: { ...where, published: true, status: 'PUBLISHED' },
    });
  }

  // Admin methods
  async create(data: Prisma.CourseCreateInput) {
    return prisma.course.create({ data });
  }

  async update(id: string, data: Prisma.CourseUpdateInput) {
    return prisma.course.update({
      where: { id },
      data,
    });
  }

  async delete(id: string) {
    return prisma.course.delete({
      where: { id },
    });
  }

  /**
   * Group lessons by section for sidebar display
   */
  private groupLessonsBySection(
    lessons: Array<
      LessonWithProgress & { progress?: Array<{ watchedSeconds: number; completed: boolean }> }
    >,
    _userId: string
  ): SectionWithLessons[] {
    const sectionMap = new Map<string, SectionWithLessons>();

    for (const lesson of lessons) {
      const sectionKey = lesson.sectionTitle || 'General';

      if (!sectionMap.has(sectionKey)) {
        sectionMap.set(sectionKey, {
          title: sectionKey,
          order: lesson.sectionOrder,
          lessons: [],
          completedCount: 0,
          totalDuration: 0,
        });
      }

      const section = sectionMap.get(sectionKey);
      if (!section) continue;
      const lessonProgress =
        lesson.progress && lesson.progress.length > 0 ? lesson.progress[0] : null;

      section.lessons.push({
        ...lesson,
        progress: lessonProgress,
      });
      section.totalDuration += lesson.duration;
      if (lessonProgress?.completed) {
        section.completedCount++;
      }
    }

    // Sort sections by order
    return Array.from(sectionMap.values()).sort((a, b) => a.order - b.order);
  }
}
