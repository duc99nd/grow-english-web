'use client';

import { useFlashcardSession } from '@/hooks/use-flashcard-session';
import type { VocabularyWord } from '@/hooks/use-vocabulary';
import { Button } from '@english-learning/ui';
import confetti from 'canvas-confetti';
import { AnimatePresence, motion } from 'framer-motion';
import { RefreshCw, Trophy } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { Flashcard } from './Flashcard';
import { ReviewControls } from './ReviewControls';

export function FlashcardDeck() {
  const t = useTranslations('review');
  const {
    currentCard,
    currentIndex,
    totalCards,
    isFlipped,
    handleFlip,
    handleRate,
    isLoading,
    sessionComplete,
    sessionStats,
    restart,
  } = useFlashcardSession();

  useEffect(() => {
    if (sessionComplete) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#22c55e', '#3b82f6', '#f59e0b'],
      });
    }
  }, [sessionComplete]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
        <p className="mt-4 text-muted-foreground animate-pulse">Loading cards...</p>
      </div>
    );
  }

  if (sessionComplete) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center p-8 bg-card rounded-3xl border-2 border-border shadow-lg">
        <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mb-6">
          <Trophy className="h-10 w-10 text-yellow-600" />
        </div>
        <h2 className="text-3xl font-black text-foreground mb-2">Session Complete!</h2>
        <p className="text-muted-foreground mb-8">Great job keeping up with your daily review.</p>

        <div className="grid grid-cols-2 gap-4 w-full max-w-sm mb-8">
          <div className="bg-green-50 p-4 rounded-xl border border-green-100">
            <p className="text-xs font-bold text-green-600 uppercase">Correct</p>
            <p className="text-2xl font-black text-green-700">{sessionStats.correct}</p>
          </div>
          <div className="bg-red-50 p-4 rounded-xl border border-red-100">
            <p className="text-xs font-bold text-red-600 uppercase">Hard</p>
            <p className="text-2xl font-black text-red-700">{sessionStats.wrong}</p>
          </div>
        </div>

        <Button onClick={restart} size="lg" className="rounded-xl gap-2">
          <RefreshCw className="h-4 w-4" />
          Review Again
        </Button>
      </div>
    );
  }

  if (!currentCard) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <p className="text-xl font-bold text-muted-foreground">No cards due for review!</p>
        <p className="text-sm text-muted-foreground mt-2">Come back later or learn new words.</p>
      </div>
    );
  }

  // Adapt currentCard (from API response) to VocabularyWord (for Flashcard component)
  // Assuming property names match or we map them here.
  // The hook defines `word`, `pronunciation`, `definition`, etc.
  // Flashcard expects `VocabularyWord` which has `id, word, pronunciation...`
  const cardData: VocabularyWord = {
    id: currentCard.cardId,
    word: currentCard.word,
    pronunciation: currentCard.pronunciation || '',
    definition: currentCard.definition,
    example: currentCard.example,
    translation: currentCard.translation,
    type: currentCard.type,
    // Add other fields if needed
  };

  const progress = ((currentIndex + 1) / totalCards) * 100;

  return (
    <div className="flex flex-col items-center w-full max-w-lg mx-auto">
      {/* Progress Bar */}
      <div className="w-full h-2 bg-slate-100 rounded-full mb-8 overflow-hidden">
        <motion.div
          className="h-full bg-primary"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      <div className="relative w-full aspect-[3/4]">
        <AnimatePresence mode="wait">
          <Flashcard
            key={currentCard.cardId} // Key change triggers generic re-mount, maybe we want AnimatePresence transition
            word={cardData}
            isFlipped={isFlipped}
            onFlip={handleFlip}
          />
        </AnimatePresence>
      </div>

      <ReviewControls onRate={handleRate} disabled={isFlipped === false} />

      {!isFlipped && (
        <p className="text-sm text-muted-foreground mt-4 animate-pulse">{t('tapToReveal')}</p>
      )}
    </div>
  );
}
