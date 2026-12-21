import { apiFetch } from '@/lib/api-client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

interface LessonProgress {
  watchedSeconds: number;
  completed: boolean;
}

interface Lesson {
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
  progress?: LessonProgress | null;
  transcript?: string | null;
  attachments?: string[];
}

interface Section {
  title: string;
  order: number;
  lessons: Lesson[];
  completedCount: number;
  totalDuration: number;
}

interface Enrollment {
  progress: number;
  completedLessons: number;
  currentLessonId: string | null;
  enrolledAt: string;
}

interface CourseProgress {
  completedLessons: number;
  totalLessons: number;
  percent: number;
}

interface Instructor {
  id: string;
  name: string | null;
  image: string | null;
}

export interface CourseLearnData {
  id: string;
  slug: string;
  title: string;
  titleVi: string | null;
  description: string;
  descriptionVi: string | null;
  thumbnail: string | null;
  level: string;
  duration: number;
  lessonCount: number;
  instructor: Instructor;
  isEnrolled: boolean;
  enrollment: Enrollment | null;
  sections: Section[];
  progress: CourseProgress;
  lessons: Lesson[];
}

interface VideoUrlResponse {
  url: string;
  expiresAt: number;
}

interface ProgressUpdateResponse {
  completed: boolean;
  progressPercent: number;
}

export function useCourseLearn(slug: string) {
  return useQuery({
    queryKey: ['course-learn', slug],
    queryFn: async () => {
      const response = await apiFetch<CourseLearnData>(`/courses/${slug}/learn`);
      return response;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useEnrollCourse(slug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      return apiFetch(`/courses/${slug}/enroll`, { method: 'POST' });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['course-learn', slug] });
    },
  });
}

export function useVideoUrl(slug: string, lessonId: string | null) {
  return useQuery({
    queryKey: ['video-url', slug, lessonId],
    queryFn: async () => {
      if (!lessonId) return null;
      const response = await apiFetch<VideoUrlResponse>(
        `/courses/${slug}/lessons/${lessonId}/video-url`
      );
      return response;
    },
    enabled: !!lessonId,
    staleTime: 1000 * 60 * 30, // 30 minutes (less than 2hr expiry)
  });
}

export function useUpdateProgress(slug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      lessonId,
      watchedSeconds,
      totalSeconds,
    }: {
      lessonId: string;
      watchedSeconds: number;
      totalSeconds: number;
    }) => {
      return apiFetch<ProgressUpdateResponse>(`/courses/${slug}/lessons/${lessonId}/progress`, {
        method: 'POST',
        body: JSON.stringify({ watchedSeconds, totalSeconds }),
      });
    },
    onSuccess: () => {
      // Optionally invalidate or update cache
      queryClient.invalidateQueries({ queryKey: ['course-learn', slug] });
    },
  });
}

export function useMarkComplete(slug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (lessonId: string) => {
      return apiFetch(`/courses/${slug}/lessons/${lessonId}/complete`, {
        method: 'POST',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['course-learn', slug] });
    },
  });
}
