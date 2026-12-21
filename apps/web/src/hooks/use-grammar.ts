import { apiFetch } from '@/lib/api-client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

// ============================================
// Types
// ============================================

export interface GrammarLesson {
  id: string;
  title: string;
  titleVi: string | null;
  slug: string;
  duration: number | null;
  hasTheory: boolean;
  hasQuiz: boolean;
  free: boolean;
  order: number;
}

export interface GrammarTopic {
  id: string;
  slug: string;
  name: string;
  nameVi: string | null;
  description: string | null;
  descriptionVi: string | null;
  level: string;
  lessons: GrammarLesson[];
  totalDuration: string;
  icon: string | null;
  ieltsRelevance: number;
  toeicRelevance: number;
  businessRelevance: number;
  dailyRelevance: number;
}

export interface GrammarStats {
  topics: number;
  lessons: number;
}

export interface PracticeItem {
  id: string;
  type: 'MULTIPLE_CHOICE' | 'FILL_BLANK' | 'ERROR_CORRECTION' | 'WORD_REORDER';
  prompt: string;
  promptVi: string | null;
  choices: string[] | null;
  lessonId: string;
  lessonTitle: string;
  box?: number;
  dueStatus?: 'due' | 'new' | 'review';
}

export interface PracticeAnswerResult {
  isCorrect: boolean;
  correctAnswer: string | string[];
  explanationVi: string;
  srs?: {
    previousBox: number;
    newBox: number;
    nextDueAt: string;
  };
}

export interface UserGrammarProfile {
  placementLevel: string | null;
  placementScore: number | null;
  learningGoal: string | null;
  targetScore: string | null;
  strengths: string[] | null;
  weaknesses: string[] | null;
  languageVariant: string;
  dailyGoalMins: number;
  streak: {
    current: number;
    longest: number;
  };
  badges: Array<{ type: string; earnedAt: string }>;
  stats: {
    totalLessons: number;
    completedLessons: number;
    totalPractice: number;
  };
}

export interface UserMistakes {
  topMistakes: Array<{ category: string; count: number; lessonId?: string }>;
  totalMistakes: number;
}

// ============================================
// API Response Types
// ============================================

interface GrammarTopicsResponse {
  topics: Array<{
    id: string;
    title: string;
    titleVi: string | null;
    slug: string;
    description: string | null;
    descriptionVi: string | null;
    level: string;
    icon: string | null;
    imageUrl: string | null;
    ieltsRelevance: number;
    toeicRelevance: number;
    businessRelevance: number;
    dailyRelevance: number;
    lessons: Array<{
      id: string;
      title: string;
      titleVi: string | null;
      slug: string;
      order: number;
      duration: number | null;
      published: boolean;
      free: boolean;
    }>;
    _count: { lessons: number };
  }>;
  stats: GrammarStats;
}

interface DailyPracticeResponse {
  date: string;
  totalItems: number;
  items: PracticeItem[];
}

// ============================================
// Mock Data (Fallback)
// ============================================

const mockGrammarTopics: GrammarTopic[] = [
  {
    id: '1',
    slug: 'verb-tenses',
    name: 'Verb Tenses',
    nameVi: 'Các thì động từ',
    description: 'Master all English verb tenses',
    descriptionVi: 'Nắm vững tất cả các thì trong tiếng Anh',
    level: 'BEGINNER',
    totalDuration: '2h 30min',
    icon: '⏰',
    ieltsRelevance: 9,
    toeicRelevance: 9,
    businessRelevance: 7,
    dailyRelevance: 8,
    lessons: [
      {
        id: '1',
        title: 'Present Simple',
        titleVi: 'Thì Hiện tại đơn',
        slug: 'present-simple',
        duration: 15,
        hasTheory: true,
        hasQuiz: true,
        free: true,
        order: 1,
      },
      {
        id: '2',
        title: 'Present Continuous',
        titleVi: 'Thì Hiện tại tiếp diễn',
        slug: 'present-continuous',
        duration: 15,
        hasTheory: true,
        hasQuiz: true,
        free: true,
        order: 2,
      },
      {
        id: '3',
        title: 'Past Simple',
        titleVi: 'Thì Quá khứ đơn',
        slug: 'past-simple',
        duration: 15,
        hasTheory: true,
        hasQuiz: true,
        free: false,
        order: 3,
      },
    ],
  },
  {
    id: '2',
    slug: 'articles',
    name: 'Articles',
    nameVi: 'Mạo từ',
    description: 'Learn to use a, an, the correctly',
    descriptionVi: 'Học cách dùng a, an, the đúng cách',
    level: 'BEGINNER',
    totalDuration: '1h 30min',
    icon: '📝',
    ieltsRelevance: 8,
    toeicRelevance: 7,
    businessRelevance: 6,
    dailyRelevance: 9,
    lessons: [
      {
        id: '4',
        title: 'Indefinite Articles',
        titleVi: 'Mạo từ không xác định',
        slug: 'indefinite-articles',
        duration: 12,
        hasTheory: true,
        hasQuiz: true,
        free: true,
        order: 1,
      },
      {
        id: '5',
        title: 'Definite Article',
        titleVi: 'Mạo từ xác định',
        slug: 'definite-article',
        duration: 12,
        hasTheory: true,
        hasQuiz: true,
        free: true,
        order: 2,
      },
    ],
  },
  {
    id: '3',
    slug: 'prepositions',
    name: 'Prepositions',
    nameVi: 'Giới từ',
    description: 'Master prepositions of time, place, and movement',
    descriptionVi: 'Nắm vững giới từ chỉ thời gian, địa điểm và chuyển động',
    level: 'INTERMEDIATE',
    totalDuration: '2h',
    icon: '📍',
    ieltsRelevance: 7,
    toeicRelevance: 8,
    businessRelevance: 7,
    dailyRelevance: 8,
    lessons: [
      {
        id: '6',
        title: 'Prepositions of Time',
        titleVi: 'Giới từ chỉ thời gian',
        slug: 'prepositions-time',
        duration: 15,
        hasTheory: true,
        hasQuiz: true,
        free: true,
        order: 1,
      },
      {
        id: '7',
        title: 'Prepositions of Place',
        titleVi: 'Giới từ chỉ nơi chốn',
        slug: 'prepositions-place',
        duration: 15,
        hasTheory: true,
        hasQuiz: true,
        free: false,
        order: 2,
      },
    ],
  },
  {
    id: '4',
    slug: 'conditionals',
    name: 'Conditionals',
    nameVi: 'Câu điều kiện',
    description: 'Master all types of conditional sentences',
    descriptionVi: 'Nắm vững tất cả các loại câu điều kiện',
    level: 'UPPER_INTERMEDIATE',
    totalDuration: '2h 15min',
    icon: '❓',
    ieltsRelevance: 9,
    toeicRelevance: 6,
    businessRelevance: 5,
    dailyRelevance: 6,
    lessons: [
      {
        id: '8',
        title: 'Zero & First Conditional',
        titleVi: 'Điều kiện loại 0 & 1',
        slug: 'zero-first-conditional',
        duration: 18,
        hasTheory: true,
        hasQuiz: true,
        free: true,
        order: 1,
      },
      {
        id: '9',
        title: 'Second Conditional',
        titleVi: 'Điều kiện loại 2',
        slug: 'second-conditional',
        duration: 15,
        hasTheory: true,
        hasQuiz: true,
        free: false,
        order: 2,
      },
    ],
  },
];

// ============================================
// Hooks
// ============================================

export function useGrammarTopics(goal?: string) {
  return useQuery({
    queryKey: ['grammar', 'topics', goal],
    queryFn: async () => {
      try {
        const url = goal ? `/grammar?goal=${goal}` : '/grammar';
        const response = await apiFetch<GrammarTopicsResponse>(url);

        if (!response.topics || response.topics.length === 0) {
          return {
            stats: {
              topics: mockGrammarTopics.length,
              lessons: mockGrammarTopics.reduce((a, t) => a + t.lessons.length, 0),
            },
            topics: mockGrammarTopics,
          };
        }

        return {
          stats: response.stats,
          topics: response.topics.map(
            (topic): GrammarTopic => ({
              id: topic.id,
              slug: topic.slug,
              name: topic.title,
              nameVi: topic.titleVi,
              description: topic.description,
              descriptionVi: topic.descriptionVi,
              level: topic.level,
              totalDuration: calculateTotalDuration(topic.lessons),
              icon: topic.icon || topic.imageUrl || '📚',
              ieltsRelevance: topic.ieltsRelevance,
              toeicRelevance: topic.toeicRelevance,
              businessRelevance: topic.businessRelevance,
              dailyRelevance: topic.dailyRelevance,
              lessons: topic.lessons.map(
                (lesson): GrammarLesson => ({
                  id: lesson.id,
                  title: lesson.title,
                  titleVi: lesson.titleVi,
                  slug: lesson.slug,
                  duration: lesson.duration,
                  hasTheory: true,
                  hasQuiz: true,
                  free: lesson.free,
                  order: lesson.order,
                })
              ),
            })
          ),
        };
      } catch {
        return {
          stats: {
            topics: mockGrammarTopics.length,
            lessons: mockGrammarTopics.reduce((a, t) => a + t.lessons.length, 0),
          },
          topics: mockGrammarTopics,
        };
      }
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useGrammarLesson(topicSlug: string, lessonSlug: string) {
  return useQuery({
    queryKey: ['grammar', 'lesson', topicSlug, lessonSlug],
    queryFn: async () => {
      const response = await apiFetch<{
        id: string;
        title: string;
        titleVi: string | null;
        slug: string;
        summary: string | null;
        summaryVi: string | null;
        explanation: string;
        explanationVi: string | null;
        examples: unknown;
        exercises: unknown;
        tips: string | null;
        tipsVi: string | null;
        duration: number | null;
        free: boolean;
        topic: {
          id: string;
          slug: string;
          title: string;
          titleVi: string | null;
        };
        practiceItems: PracticeItem[];
      }>(`/grammar/topics/${topicSlug}/lessons/${lessonSlug}`);
      return response;
    },
    enabled: !!topicSlug && !!lessonSlug,
  });
}

export function useDailyPractice() {
  return useQuery({
    queryKey: ['grammar', 'practice', 'today'],
    queryFn: async () => {
      const response = await apiFetch<DailyPracticeResponse>('/grammar/practice/today');
      return response;
    },
  });
}

export function useSubmitPracticeAnswer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      itemId: string;
      lessonId: string;
      answer: string | string[];
      timeSpent?: number;
    }) => {
      const response = await apiFetch<PracticeAnswerResult>('/grammar/practice/answer', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['grammar', 'practice'] });
      queryClient.invalidateQueries({ queryKey: ['grammar', 'profile'] });
    },
  });
}

export function useGrammarProfile() {
  return useQuery({
    queryKey: ['grammar', 'profile'],
    queryFn: async () => {
      const response = await apiFetch<UserGrammarProfile>('/grammar/profile');
      return response;
    },
  });
}

export function useUpdateGrammarProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      learningGoal?: string;
      targetScore?: string;
      languageVariant?: string;
      dailyGoalMins?: number;
    }) => {
      const response = await apiFetch<UserGrammarProfile>('/grammar/profile', {
        method: 'PUT',
        body: JSON.stringify(data),
      });
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['grammar', 'profile'] });
    },
  });
}

export function useGrammarMistakes() {
  return useQuery({
    queryKey: ['grammar', 'mistakes'],
    queryFn: async () => {
      const response = await apiFetch<UserMistakes>('/grammar/mistakes');
      return response;
    },
  });
}

// ============================================
// Helpers
// ============================================

function calculateTotalDuration(lessons: Array<{ duration: number | null }>): string {
  const totalMinutes = lessons.reduce((sum, l) => sum + (l.duration || 10), 0);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}min`;
  }
  return `${minutes} min`;
}
