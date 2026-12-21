import { apiFetch } from '@/lib/api-client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

// Backend returns (UserWordProgress & { entry: VocabularyEntry })[]
interface FlashcardItem {
  id: string; // Progress ID
  entryId: string;
  box: number;
  entry: {
    id: string;
    word: string;
    pronunciation: string | null;
    definition: string | null; // Prisma might be nullable
    example: string | null;
    translation: string | null; // or meaning
    partOfSpeech: string;
  };
}

export function useFlashcardSession() {
  const queryClient = useQueryClient();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [sessionComplete, setSessionComplete] = useState(false);
  const [sessionStats, setSessionStats] = useState({ correct: 0, wrong: 0 });

  const {
    data: cardsRaw,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['flashcards', 'due'],
    queryFn: async () => {
      // API returns array directly
      return apiFetch<FlashcardItem[]>('/flashcards/due');
    },
    staleTime: 0,
  });

  const cards = cardsRaw || [];
  const currentItem = cards[currentIndex];

  // Map backend item to frontend format
  const currentCard = currentItem
    ? {
        cardId: currentItem.id, // Progress ID for review submission
        word: currentItem.entry.word,
        pronunciation: currentItem.entry.pronunciation,
        definition: currentItem.entry.definition || '',
        example: currentItem.entry.example || '',
        translation: currentItem.entry.translation || '',
        type: currentItem.entry.partOfSpeech,
      }
    : undefined;

  const reviewMutation = useMutation({
    mutationFn: async ({ cardId, quality }: { cardId: string; quality: number }) => {
      return apiFetch(`/flashcards/${cardId}/review`, {
        method: 'POST',
        body: JSON.stringify({ quality }),
      });
    },
    onSuccess: () => {
      // Prefetch or invalidate? Invalidate global stats
      queryClient.invalidateQueries({ queryKey: ['gamification-stats'] });
    },
  });

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const handleRate = async (rating: 'hard' | 'good' | 'easy') => {
    if (!currentCard) return;

    // Quality mapping: hard=0?, good=3-4?, easy=5?
    // Let's assume generic 1-5 scale or Leitner Logic needs boolean?
    // Start with simplistic: Hard=1, Good=3, Easy=5.
    let quality = 3;
    if (rating === 'hard') quality = 1;
    if (rating === 'good') quality = 3;
    if (rating === 'easy') quality = 5;

    // Optimistic UI update
    const isCorrect = quality >= 3;
    setSessionStats((prev) => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      wrong: prev.wrong + (isCorrect ? 0 : 1),
    }));

    // Reset flip
    setIsFlipped(false);

    // Call API
    reviewMutation.mutate({ cardId: currentCard.cardId, quality });

    // Advance
    if (currentIndex < cards.length - 1) {
      setTimeout(() => setCurrentIndex((prev) => prev + 1), 150); // slight delay for animation
    } else {
      setSessionComplete(true);
    }
  };

  return {
    cards,
    currentCard,
    currentIndex,
    totalCards: cards.length,
    isFlipped,
    handleFlip,
    handleRate,
    isLoading,
    error,
    sessionComplete,
    sessionStats,
    restart: () => {
      setCurrentIndex(0);
      setSessionComplete(false);
      setSessionStats({ correct: 0, wrong: 0 });
      refetch();
    },
  };
}
