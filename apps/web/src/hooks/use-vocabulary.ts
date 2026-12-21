import { apiFetch } from '@/lib/api-client';
import { useAuthStore } from '@/stores/auth-store';
import { useQuery } from '@tanstack/react-query';

export interface VocabularyTopic {
  id: string;
  name: string;
  nameVi: string;
  words: number;
  level: string;
  icon: string;
  progress: number;
}

interface VocabularySetWithProgress {
  slug: string;
  title: string;
  level: string;
  imageUrl: string | null;
  _count: {
    items?: number; // New schema v2.0
    words?: number; // Old schema
  };
  learningPaths?: Array<{
    completedItems: number;
    totalItems: number;
  }>;
}

// Mock data for when API is empty or fails
const mockVocabularyTopics: VocabularyTopic[] = [
  {
    id: 'common-words-beginner',
    name: 'Common English Words',
    nameVi: 'Từ vựng thông dụng',
    words: 20,
    level: 'BEGINNER',
    icon: '📚',
    progress: 0,
  },
  {
    id: 'ielts-academic-words',
    name: 'IELTS Academic Vocabulary',
    nameVi: 'Từ vựng IELTS Academic',
    words: 5,
    level: 'INTERMEDIATE',
    icon: '🎓',
    progress: 0,
  },
];

export function useVocabularyTopics() {
  const { accessToken } = useAuthStore();

  return useQuery({
    queryKey: ['vocabulary', 'topics', accessToken ? 'authenticated' : 'guest'],
    queryFn: async () => {
      try {
        const headers: HeadersInit = {
          'Content-Type': 'application/json',
        };
        if (accessToken) {
          headers.Authorization = `Bearer ${accessToken}`;
        }

        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/vocabulary`, {
          headers,
        });

        if (!response.ok) throw new Error('Failed to fetch');
        const data = await response.json();

        // Only use mock data if API returns empty sets (not on error)
        if (!data.sets || data.sets.length === 0) {
          console.warn('⚠️ API returned empty sets, using mock data. Please seed database.');
          return {
            stats: {
              sets: mockVocabularyTopics.length,
              words: mockVocabularyTopics.reduce((a, b) => a + b.words, 0),
            },
            topics: mockVocabularyTopics,
          };
        }

        return {
          stats: data.stats,
          topics: data.sets.map((set: VocabularySetWithProgress): VocabularyTopic => {
            // Calculate progress from learningPaths if available
            const learningPath = set.learningPaths?.[0];
            const progress = learningPath
              ? Math.round((learningPath.completedItems / learningPath.totalItems) * 100)
              : 0;

            return {
              id: set.slug,
              name: set.title,
              nameVi: set.title,
              words: set._count.items ?? set._count.words ?? 0,
              level: set.level,
              icon: set.imageUrl ?? '📘',
              progress,
            };
          }),
        };
      } catch (error) {
        // On network error, throw to show error state
        console.error('❌ Failed to fetch vocabulary sets:', error);
        throw error;
      }
    },
    staleTime: 5 * 60 * 1000,
  });
}

export interface VocabularyWord {
  id: string;
  word: string;
  pronunciation: string;
  definition: string;
  example: string;
  translation: string;
  type: string;
  imageUrl?: string;
  audioUrl?: string;
  entryId?: string; // For progress tracking
}

interface VocabularySetResponse {
  id: string;
  title: string;
  description: string | null;
  items: Array<{
    id: string;
    definition: string;
    example: string;
    translation: string;
    imageUrl: string | null;
    order: number;
    entry: {
      id: string;
      word: string;
      pronunciation: string | null;
      partOfSpeech: string;
      level: string;
    };
  }>;
}

export function useVocabularySet(slug: string) {
  return useQuery({
    queryKey: ['vocabulary', slug],
    queryFn: async () => {
      const response = await apiFetch<VocabularySetResponse>(`/vocabulary/${slug}`);

      return {
        id: response.id,
        title: response.title,
        description: response.description || '',
        words: response.items.map(
          (item): VocabularyWord => ({
            id: item.id,
            entryId: item.entry.id,
            word: item.entry.word,
            pronunciation: item.entry.pronunciation || '',
            type: item.entry.partOfSpeech,
            definition: item.definition,
            translation: item.translation,
            example: item.example,
            imageUrl: item.imageUrl || undefined,
          })
        ),
      };
    },
    enabled: !!slug,
  });
}

// Game vocabulary interface
export interface GameWord {
  id: string;
  word: string;
  translation: string;
  hint?: string;
}

// Fetch vocabulary words for games - shuffled and limited
export function useGameVocabulary(setSlug?: string, limit = 6) {
  return useQuery({
    queryKey: ['game-vocabulary', setSlug, limit],
    queryFn: async (): Promise<GameWord[]> => {
      // If no specific set, get words from review queue or random set
      const endpoint = setSlug ? `/vocabulary/${setSlug}` : '/vocabulary/review';

      try {
        const response = await apiFetch<
          | VocabularySetResponse
          | { words: Array<{ id: string; word: string; translation: string }> }
        >(endpoint);

        let words: GameWord[] = [];

        if ('items' in response) {
          // From specific set
          words = response.items.map((item) => ({
            id: item.id,
            word: item.entry.word,
            translation: item.translation,
            hint: item.definition,
          }));
        } else if ('words' in response) {
          // From review queue
          words = response.words.map((w) => ({
            id: w.id,
            word: w.word,
            translation: w.translation,
          }));
        }

        // Shuffle and limit
        const shuffled = words.sort(() => Math.random() - 0.5);
        return shuffled.slice(0, limit);
      } catch {
        // Return mock data as fallback
        return [
          { id: '1', word: 'beautiful', translation: 'đẹp', hint: 'A common adjective' },
          { id: '2', word: 'happy', translation: 'vui vẻ', hint: 'An emotion' },
          { id: '3', word: 'mountain', translation: 'núi', hint: 'Natural formation' },
          { id: '4', word: 'ocean', translation: 'đại dương', hint: 'Large body of water' },
          { id: '5', word: 'garden', translation: 'vườn', hint: 'For plants' },
          { id: '6', word: 'sunset', translation: 'hoàng hôn', hint: 'Evening sky' },
        ].slice(0, limit);
      }
    },
    staleTime: 30 * 1000, // 30 seconds - new words on each game
  });
}
