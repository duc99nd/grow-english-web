import { apiFetch } from '@/lib/api-client';
import { useQuery } from '@tanstack/react-query';

export interface Course {
  id: string;
  title: string;
  description: string;
  level: string;
  duration: string;
  lessons: number;
  tags: string[];
  rating: number;
}

interface CoursesResponse {
  courses: Array<{
    title: string;
    slug: string;
    description: string | null;
    level: string;
    duration: number | null;
    category: string | null;
    _count: {
      lessons: number;
    };
  }>;
  total: number;
}

interface UseCoursesParams {
  level?: string;
  category?: string;
  search?: string;
}

export function useCourses(params: UseCoursesParams = {}) {
  return useQuery({
    queryKey: ['courses', params],
    queryFn: async () => {
      try {
        const searchParams = new URLSearchParams();
        if (params.level && params.level !== 'all')
          searchParams.set('level', params.level.toLowerCase());
        if (params.category && params.category !== 'all')
          searchParams.set('category', params.category);
        if (params.search) searchParams.set('search', params.search);

        const response = await apiFetch<CoursesResponse>(`/courses?${searchParams.toString()}`);

        if (!response.courses || response.courses.length === 0) {
          return { total: 0, courses: [] };
        }

        return {
          total: response.total,
          courses: response.courses.map(
            (course): Course => ({
              id: course.slug,
              title: course.title,
              description: course.description || '',
              level: course.level,
              duration: course.duration ? `${Math.ceil(course.duration / 60)}h` : '4 weeks',
              lessons: course._count.lessons,
              tags: course.category ? [course.category] : [],
              rating: 4.8,
            })
          ),
        };
      } catch {
        return { total: 0, courses: [] };
      }
    },
  });
}
