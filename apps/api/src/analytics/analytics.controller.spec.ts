import { Test, type TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsService } from './analytics.service';

describe('AnalyticsController', () => {
  let controller: AnalyticsController;
  let analyticsService: AnalyticsService;

  const mockAnalyticsService = {
    getAdminOverview: vi.fn(),
    getUsersByLevel: vi.fn(),
    getTopCourses: vi.fn(),
    getRecentActivity: vi.fn(),
    getDailyActiveUsers: vi.fn(),
    getUserProgress: vi.fn(),
    getUserStats: vi.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AnalyticsController],
      providers: [
        {
          provide: AnalyticsService,
          useValue: mockAnalyticsService,
        },
      ],
    }).compile();

    controller = module.get<AnalyticsController>(AnalyticsController);
    analyticsService = module.get<AnalyticsService>(AnalyticsService);

    // Reset mocks
    vi.clearAllMocks();
  });

  describe('getAdminOverview', () => {
    it('should return admin overview statistics', async () => {
      const mockOverview = {
        totalUsers: 100,
        activeUsers: 50,
        newUsersThisWeek: 10,
        totalCourses: 20,
        totalLessons: 200,
        totalVocabularyWords: 5000,
        averageCompletionRate: 75,
      };

      mockAnalyticsService.getAdminOverview.mockResolvedValue(mockOverview);

      const result = await controller.getAdminOverview();

      expect(result).toEqual(mockOverview);
      expect(analyticsService.getAdminOverview).toHaveBeenCalled();
    });
  });

  describe('getUsersByLevel', () => {
    it('should return users grouped by level', async () => {
      const mockUsersByLevel = [
        { level: 'BEGINNER', count: 30 },
        { level: 'INTERMEDIATE', count: 50 },
        { level: 'ADVANCED', count: 20 },
      ];

      mockAnalyticsService.getUsersByLevel.mockResolvedValue(mockUsersByLevel);

      const result = await controller.getUsersByLevel();

      expect(result).toEqual(mockUsersByLevel);
      expect(analyticsService.getUsersByLevel).toHaveBeenCalled();
    });
  });

  describe('getTopCourses', () => {
    it('should return top courses with default limit', async () => {
      const mockTopCourses = [
        { id: '1', title: 'Course 1', enrollments: 100, averageCompletion: 80 },
        { id: '2', title: 'Course 2', enrollments: 50, averageCompletion: 60 },
      ];

      mockAnalyticsService.getTopCourses.mockResolvedValue(mockTopCourses);

      const result = await controller.getTopCourses();

      expect(result).toEqual(mockTopCourses);
      expect(analyticsService.getTopCourses).toHaveBeenCalled();
    });

    it('should return top courses with custom limit', async () => {
      const mockTopCourses = [
        { id: '1', title: 'Course 1', enrollments: 100, averageCompletion: 80 },
      ];

      mockAnalyticsService.getTopCourses.mockResolvedValue(mockTopCourses);

      const result = await controller.getTopCourses('5');

      expect(result).toEqual(mockTopCourses);
      expect(analyticsService.getTopCourses).toHaveBeenCalledWith(5);
    });
  });

  describe('getRecentActivity', () => {
    it('should return recent activity with default limit', async () => {
      const mockActivity = [
        { id: '1', userId: 'user1', userName: 'User 1', action: 'completed', item: 'Lesson 1' },
      ];

      mockAnalyticsService.getRecentActivity.mockResolvedValue(mockActivity);

      const result = await controller.getRecentActivity();

      expect(result).toEqual(mockActivity);
      expect(analyticsService.getRecentActivity).toHaveBeenCalledWith(10);
    });

    it('should return recent activity with custom limit', async () => {
      const mockActivity = [
        { id: '1', userId: 'user1', userName: 'User 1', action: 'completed', item: 'Lesson 1' },
      ];

      mockAnalyticsService.getRecentActivity.mockResolvedValue(mockActivity);

      const result = await controller.getRecentActivity('5');

      expect(result).toEqual(mockActivity);
      expect(analyticsService.getRecentActivity).toHaveBeenCalledWith(5);
    });
  });

  describe('getDailyActiveUsers', () => {
    it('should return DAU with default days', async () => {
      const mockDau = [
        { date: '2024-01-01', count: 100 },
        { date: '2024-01-02', count: 120 },
      ];

      mockAnalyticsService.getDailyActiveUsers.mockResolvedValue(mockDau);

      const result = await controller.getDailyActiveUsers();

      expect(result).toEqual(mockDau);
      expect(analyticsService.getDailyActiveUsers).toHaveBeenCalledWith(7);
    });
  });

  describe('getUserProgress', () => {
    it('should return user progress for authenticated user', async () => {
      const mockRequest = { user: { id: 'learner-fixture' } };
      const mockProgress = {
        vocabulary: { total: 100, mastered: 50, dueForReview: 10 },
        courses: [],
      };

      mockAnalyticsService.getUserProgress.mockResolvedValue(mockProgress);

      const result = await controller.getUserProgress(
        mockRequest as unknown as { user: { id: string } }
      );

      expect(result).toEqual(mockProgress);
      expect(analyticsService.getUserProgress).toHaveBeenCalledWith('learner-fixture');
    });
  });

  describe('getUserStats', () => {
    it('should return user stats for authenticated user', async () => {
      const mockRequest = { user: { id: 'learner-fixture' } };
      const mockStats = {
        wordsLearned: 500,
        setsCompleted: 10,
        streak: 7,
        daysActive: 30,
        totalReviews: 1000,
      };

      mockAnalyticsService.getUserStats.mockResolvedValue(mockStats);

      const result = await controller.getUserStats(
        mockRequest as unknown as { user: { id: string } }
      );

      expect(result).toEqual(mockStats);
      expect(analyticsService.getUserStats).toHaveBeenCalledWith('learner-fixture');
    });
  });
});
