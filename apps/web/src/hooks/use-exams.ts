import { apiFetch } from '@/lib/api-client';
import { useQuery } from '@tanstack/react-query';

export interface Exam {
  id: string;
  title: string;
  type: string;
  duration: string;
  questions: number;
  level: string;
  completed: boolean;
  score?: number | string;
}

interface ExamsResponse {
  exams: Array<{
    id: string;
    slug: string;
    title: string;
    type: string;
    level: string | null;
    duration: number;
    _count: {
      questions: number;
    };
  }>;
  stats: {
    exams: number;
    questions: number;
  };
}

// Mock data for when API is empty or fails
const mockExams: Exam[] = [
  {
    id: 'placement-test',
    title: 'Placement Test',
    type: 'PLACEMENT_TEST',
    duration: '15 phút',
    questions: 30,
    level: 'All',
    completed: false,
  },
  {
    id: 'ielts-reading-mock',
    title: 'IELTS Reading Mock Test',
    type: 'IELTS',
    duration: '60 phút',
    questions: 40,
    level: 'Upper-Intermediate',
    completed: false,
  },
  {
    id: 'toeic-listening',
    title: 'TOEIC Listening Practice',
    type: 'TOEIC',
    duration: '45 phút',
    questions: 100,
    level: 'Intermediate',
    completed: false,
  },
  {
    id: 'grammar-test-a2',
    title: 'Grammar Test - A2 Level',
    type: 'PRACTICE_TEST',
    duration: '30 phút',
    questions: 50,
    level: 'Elementary',
    completed: false,
  },
  {
    id: 'vocabulary-test-b1',
    title: 'Vocabulary Test - B1 Level',
    type: 'PRACTICE_TEST',
    duration: '25 phút',
    questions: 40,
    level: 'Intermediate',
    completed: false,
  },
];

export function useExams() {
  return useQuery({
    queryKey: ['exams'],
    queryFn: async () => {
      try {
        const response = await apiFetch<ExamsResponse>('/exams');

        if (!response.exams || response.exams.length === 0) {
          return {
            stats: { total: mockExams.length, completed: 0, avgScore: '-' },
            exams: mockExams,
          };
        }

        return {
          stats: {
            total: response.stats.exams,
            completed: 0,
            avgScore: '-',
          },
          exams: response.exams.map(
            (exam): Exam => ({
              id: exam.slug,
              title: exam.title,
              type: exam.type,
              duration: `${exam.duration} phút`,
              questions: exam._count.questions,
              level: exam.level || 'All',
              completed: false,
              score: undefined,
            })
          ),
        };
      } catch {
        return {
          stats: { total: mockExams.length, completed: 0, avgScore: '-' },
          exams: mockExams,
        };
      }
    },
    staleTime: 5 * 60 * 1000,
  });
}
