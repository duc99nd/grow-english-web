import { LessonProgressService } from './lesson-progress.service';
import { VideoService } from './video.service';
import { NotFoundException } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CoursesController } from './courses.controller';
import { CoursesService } from './courses.service';

describe('CoursesController', () => {
  let controller: CoursesController;
  let service: CoursesService;

  const mockCoursesService = {
    findAll: vi.fn(),
    findOne: vi.fn(),
    count: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CoursesController],
      providers: [
        {provide: LessonProgressService, useValue: {}},
        {provide: VideoService, useValue: {}},
        {
          provide: CoursesService,
          useValue: mockCoursesService,
        },
      ],
    }).compile();

    controller = module.get<CoursesController>(CoursesController);
    service = module.get<CoursesService>(CoursesService);
    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return courses with total count', async () => {
      const mockCourses = [
        { id: '1', title: 'Course 1', slug: 'course-1' },
        { id: '2', title: 'Course 2', slug: 'course-2' },
      ];
      mockCoursesService.findAll.mockResolvedValue(mockCourses);
      mockCoursesService.count.mockResolvedValue(2);

      const result = await controller.findAll();

      expect(result).toEqual({ courses: mockCourses, total: 2 });
      expect(service.findAll).toHaveBeenCalled();
      expect(service.count).toHaveBeenCalled();
    });

    it('should filter by level', async () => {
      mockCoursesService.findAll.mockResolvedValue([]);
      mockCoursesService.count.mockResolvedValue(0);

      await controller.findAll('beginner');

      expect(service.findAll).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ level: 'BEGINNER' }),
        })
      );
    });

    it('should handle pagination', async () => {
      mockCoursesService.findAll.mockResolvedValue([]);
      mockCoursesService.count.mockResolvedValue(10);

      await controller.findAll(undefined, undefined, undefined, '0', '10');

      expect(service.findAll).toHaveBeenCalledWith(
        expect.objectContaining({
          skip: 0,
          take: 10,
        })
      );
    });
  });

  describe('findOne', () => {
    it('should return a course by slug', async () => {
      const mockCourse = { id: '1', title: 'Course 1', slug: 'course-1' };
      mockCoursesService.findOne.mockResolvedValue(mockCourse);

      const result = await controller.findOne('course-1');

      expect(result).toEqual(mockCourse);
      expect(service.findOne).toHaveBeenCalledWith('course-1');
    });

    it('should throw NotFoundException if course not found', async () => {
      mockCoursesService.findOne.mockResolvedValue(null);

      await expect(controller.findOne('non-existent')).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('should create a new course', async () => {
      const courseData = { title: 'New Course', slug: 'new-course' };
      const createdCourse = { id: '3', ...courseData };
      mockCoursesService.create.mockResolvedValue(createdCourse);

      const result = await controller.create(courseData);

      expect(result).toEqual(createdCourse);
      expect(service.create).toHaveBeenCalledWith(courseData);
    });
  });

  describe('update', () => {
    it('should update a course', async () => {
      const updateData = { title: 'Updated Course' };
      const updatedCourse = { id: '1', title: 'Updated Course', slug: 'course-1' };
      mockCoursesService.update.mockResolvedValue(updatedCourse);

      const result = await controller.update('1', updateData);

      expect(result).toEqual(updatedCourse);
      expect(service.update).toHaveBeenCalledWith('1', updateData);
    });
  });

  describe('delete', () => {
    it('should delete a course', async () => {
      mockCoursesService.delete.mockResolvedValue({ id: '1' });

      await controller.delete('1');

      expect(service.delete).toHaveBeenCalledWith('1');
    });
  });
});
