'use client';

import { Flashcard } from '@/components/vocabulary/Flashcard';
import { useVocabularySet } from '@/hooks/use-vocabulary';
import { useAuthStore } from '@/stores/auth-store';
import { Badge, Button, Input, Progress, Skeleton } from '@english-learning/ui';
import confetti from 'canvas-confetti';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  FastForward,
  HelpCircle,
  Keyboard,
  RotateCcw,
  ThumbsDown,
  ThumbsUp,
  X,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

export default function VocabularyLearningPage() {
  const _t = useTranslations('vocabulary');
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;
  const { data: set, isLoading } = useVocabularySet(slug);
  const { accessToken, isAuthenticated } = useAuthStore();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [studyMode, setStudyMode] = useState<'flashcard' | 'typing'>('flashcard');
  const [userAnswer, setUserAnswer] = useState('');
  const [answerStatus, setAnswerStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [streak, setStreak] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input when moving to next card in typing mode
  useEffect(() => {
    if (studyMode === 'typing' && answerStatus === 'idle') {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [studyMode, answerStatus]);

  // Reset state when switching modes
  // biome-ignore lint/correctness/useExhaustiveDependencies: studyMode triggers reset intentionally
  useEffect(() => {
    setIsFlipped(false);
    setUserAnswer('');
    setAnswerStatus('idle');
  }, [studyMode]);

  // Load progress and start learning on mount
  useEffect(() => {
    if (!set || !isAuthenticated || !accessToken) return;

    const loadProgress = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/vocabulary/sets/${slug}/progress`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          }
        );

        if (response.ok) {
          const progress = await response.json();
          if (progress?.currentItemIndex) {
            setCurrentIndex(progress.currentItemIndex);
          }
        } else if (response.status === 404) {
          // No progress yet, start learning
          await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/vocabulary/sets/${slug}/start`, {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          });
        }
      } catch (error) {
        console.error('Failed to load progress:', error);
      }
    };

    loadProgress();
  }, [set, slug, accessToken, isAuthenticated]);

  if (isLoading || !set) {
    return (
      <div className="container py-12 flex flex-col items-center justify-center min-h-[60vh]">
        <Skeleton className="h-8 w-64 mb-8" />
        <Skeleton className="h-[400px] w-full max-w-md rounded-2xl" />
      </div>
    );
  }

  const currentWord = set.words[currentIndex];
  const progress = (currentIndex / set.words.length) * 100;

  const handleRate = async (quality: number) => {
    // 0: Again (wrong), 3: Hard (correct but difficult), 4: Good (correct), 5: Easy (correct)
    const isCorrect = quality >= 3;

    // Show toast based on quality
    if (quality === 0) toast.info(_t('dashboard.toast.again'));
    else if (quality === 3) toast.success(_t('dashboard.toast.hard'));
    else if (quality === 4) toast.success(_t('dashboard.toast.good'));
    else if (quality === 5) toast.success(_t('dashboard.toast.easy'));

    if (currentWord.entryId && isAuthenticated && accessToken) {
      try {
        await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/vocabulary/progress`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            entryId: currentWord.entryId,
            isCorrect,
          }),
        });
      } catch (error) {
        console.error('Failed to record progress:', error);
      }
    }

    moveToNextCard();
  };

  const checkAnswer = async () => {
    const normalizedInput = userAnswer.trim().toLowerCase();
    const normalizedWord = currentWord.word.trim().toLowerCase();

    const isCorrect = normalizedInput === normalizedWord;

    if (isCorrect) {
      setAnswerStatus('correct');
      setStreak((s) => s + 1);
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
      });
      toast.success(_t('dashboard.toast.correct'));
      setTimeout(() => moveToNextCard(), 1500);
    } else {
      setAnswerStatus('wrong');
      setStreak(0);
      toast.error(_t('dashboard.toast.incorrect'));
    }

    if (currentWord.entryId) {
      try {
        await fetch('/api/vocabulary/progress', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            entryId: currentWord.entryId,
            isCorrect,
          }),
        });
      } catch (error) {
        console.error('Failed to record progress:', error);
      }
    }
  };

  const handleSkipTyping = () => {
    setAnswerStatus('wrong');
    setStreak(0);
  };

  const moveToNextCard = async () => {
    if (isAuthenticated && accessToken && set) {
      const newIndex = currentIndex + 1;
      try {
        await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/vocabulary/sets/${slug}/progress`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            currentItemIndex: newIndex,
          }),
        });
      } catch (error) {
        console.error('Failed to save progress:', error);
      }
    }

    setTimeout(() => {
      if (currentIndex < set.words.length - 1) {
        setIsFlipped(false);
        setCurrentIndex((prev) => prev + 1);
        setUserAnswer('');
        setAnswerStatus('idle');
      } else {
        setIsCompleted(true);
        confetti({
          particleCount: 150,
          spread: 100,
          origin: { y: 0.6 },
        });
      }
    }, 100);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      if (answerStatus === 'idle') checkAnswer();
      else if (answerStatus === 'wrong') moveToNextCard();
    }
  };

  if (isCompleted) {
    return (
      <div className="container py-12 text-center min-h-[80vh] flex flex-col items-center justify-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-card p-8 rounded-3xl shadow-xl border-2 border-primary/20 max-w-md w-full"
        >
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl">
            🎉
          </div>
          <h2 className="text-3xl font-bold mb-2">Set Completed!</h2>
          <p className="text-muted-foreground mb-8">
            You've reached the end of{' '}
            <span className="font-semibold text-primary">{set.title}</span>.
          </p>

          <div className="flex flex-col gap-3">
            <Button size="lg" className="w-full gap-2" onClick={() => router.push('/vocabulary')}>
              <ArrowLeft className="h-4 w-4" /> Back to Topics
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="w-full gap-2"
              onClick={() => {
                setIsCompleted(false);
                setCurrentIndex(0);
                setStreak(0);
              }}
            >
              <RotateCcw className="h-4 w-4" /> Review Again
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="container max-w-2xl py-6 md:py-12 min-h-[90vh] flex flex-col">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={() => router.back()} className="-ml-2">
            <ArrowLeft className="h-4 w-4 mr-1" /> Back
          </Button>
          <div className="flex bg-muted p-1 rounded-lg">
            <button
              type="button"
              onClick={() => setStudyMode('flashcard')}
              className={`px-3 py-1 text-sm rounded-md transition-all ${studyMode === 'flashcard' ? 'bg-background shadow text-primary font-medium' : 'text-muted-foreground hover:text-foreground'}`}
            >
              Flashcard
            </button>
            <button
              type="button"
              onClick={() => setStudyMode('typing')}
              className={`px-3 py-1 text-sm rounded-md transition-all ${studyMode === 'typing' ? 'bg-background shadow text-primary font-medium' : 'text-muted-foreground hover:text-foreground'}`}
            >
              Typing
            </button>
          </div>
          <Badge variant="outline" className="gap-1">
            🔥 {streak}
          </Badge>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Progress</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-start md:justify-center relative">
        <AnimatePresence mode="wait">
          {studyMode === 'flashcard' ? (
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="w-full flex flex-col items-center"
            >
              <Flashcard
                word={currentWord}
                isFlipped={isFlipped}
                onFlip={() => setIsFlipped(!isFlipped)}
              />

              {/* Controls */}
              <div className="w-full max-w-md mt-8">
                <AnimatePresence mode="wait">
                  {!isFlipped ? (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                    >
                      <Button
                        size="lg"
                        className="w-full h-14 text-lg rounded-xl shadow-lg hover:shadow-xl transition-all"
                        onClick={() => setIsFlipped(true)}
                      >
                        Tap to Reveal Answer
                      </Button>
                    </motion.div>
                  ) : (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="grid grid-cols-4 gap-3"
                    >
                      <div className="flex flex-col gap-2">
                        <Button
                          variant="outline"
                          className="h-14 rounded-xl border-red-200 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950"
                          onClick={() => handleRate(0)}
                        >
                          <X className="h-6 w-6" />
                        </Button>
                        <span className="text-[10px] text-center text-muted-foreground font-medium uppercase tracking-wider">
                          Again
                        </span>
                      </div>
                      <div className="flex flex-col gap-2">
                        <Button
                          variant="outline"
                          className="h-14 rounded-xl border-orange-200 hover:bg-orange-50 hover:text-orange-600 dark:hover:bg-orange-950"
                          onClick={() => handleRate(3)}
                        >
                          <ThumbsDown className="h-6 w-6" />
                        </Button>
                        <span className="text-[10px] text-center text-muted-foreground font-medium uppercase tracking-wider">
                          Hard
                        </span>
                      </div>
                      <div className="flex flex-col gap-2">
                        <Button
                          variant="outline"
                          className="h-14 rounded-xl border-blue-200 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-950"
                          onClick={() => handleRate(4)}
                        >
                          <ThumbsUp className="h-6 w-6" />
                        </Button>
                        <span className="text-[10px] text-center text-muted-foreground font-medium uppercase tracking-wider">
                          Good
                        </span>
                      </div>
                      <div className="flex flex-col gap-2">
                        <Button
                          variant="outline"
                          className="h-14 rounded-xl border-green-200 hover:bg-green-50 hover:text-green-600 dark:hover:bg-green-950"
                          onClick={() => handleRate(5)}
                        >
                          <Check className="h-6 w-6" />
                        </Button>
                        <span className="text-[10px] text-center text-muted-foreground font-medium uppercase tracking-wider">
                          Easy
                        </span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="typing"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="w-full max-w-md flex flex-col gap-6"
            >
              {/* Question Card */}
              <div className="bg-card border rounded-2xl p-6 shadow-sm min-h-[200px] flex flex-col justify-center text-center">
                <span className="text-sm text-primary font-bold uppercase tracking-widest mb-2">
                  {currentWord.type}
                </span>
                <h3 className="text-2xl font-medium mb-4">{currentWord.translation}</h3>
                <div className="bg-muted/50 p-4 rounded-xl text-left">
                  <p className="text-sm text-muted-foreground mb-1">Definition:</p>
                  <p className="font-medium text-foreground/80">{currentWord.definition}</p>
                </div>
              </div>

              {/* Input Area */}
              <div className="flex flex-col gap-4">
                <div className="relative">
                  <Input
                    ref={inputRef}
                    value={userAnswer}
                    onChange={(e) => setUserAnswer(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Type the English word..."
                    className={`h-14 text-lg pl-12 pr-12 rounded-xl transition-all ${
                      answerStatus === 'correct'
                        ? 'border-green-500 bg-green-50 text-green-700 ring-2 ring-green-200'
                        : answerStatus === 'wrong'
                          ? 'border-red-500 bg-red-50 text-red-700 ring-2 ring-red-200'
                          : 'border-input'
                    }`}
                    disabled={answerStatus !== 'idle'}
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="off"
                  />
                  <Keyboard className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  {answerStatus === 'correct' && (
                    <motion.div
                      initial={{ scale: 0, rotate: -45 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                      className="absolute right-4 top-1/2 -translate-y-1/2"
                    >
                      <Check className="h-6 w-6 text-green-600" />
                    </motion.div>
                  )}
                  {answerStatus === 'wrong' && (
                    <motion.div
                      initial={{ scale: 0, rotate: 45 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                      className="absolute right-4 top-1/2 -translate-y-1/2"
                    >
                      <X className="h-6 w-6 text-red-600" />
                    </motion.div>
                  )}
                </div>

                {answerStatus === 'idle' ? (
                  <div className="grid grid-cols-2 gap-3">
                    <Button variant="outline" className="h-12" onClick={handleSkipTyping}>
                      <HelpCircle className="mr-2 h-4 w-4" /> Don't know
                    </Button>
                    <Button className="h-12" onClick={checkAnswer} disabled={!userAnswer.trim()}>
                      Check <FastForward className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col gap-3"
                  >
                    {answerStatus === 'wrong' && (
                      <div className="mb-4 p-4 bg-red-50 border border-red-100 rounded-xl text-center relative overflow-hidden">
                        <motion.div
                          initial={{ x: -10 }}
                          animate={{ x: [0, -10, 10, -5, 5, 0] }}
                          transition={{ duration: 0.5 }}
                        >
                          <p className="text-sm text-red-600 mb-1">Correct answer:</p>
                          <p className="text-xl font-bold text-red-700">{currentWord.word}</p>
                        </motion.div>
                      </div>
                    )}
                    <Button className="w-full h-14 text-lg" onClick={moveToNextCard}>
                      Continue <ArrowLeft className="ml-2 h-4 w-4 rotate-180" />
                    </Button>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
