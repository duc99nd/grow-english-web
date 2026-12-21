'use client';

import { Link } from '@/i18n/routing';
import { Button, Card, Progress, Skeleton } from '@english-learning/ui';
import confetti from 'canvas-confetti';
import { ArrowLeft, CheckCircle, Clock, Trophy, XCircle, Zap } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useState } from 'react';

interface ChallengeWord {
  id: string;
  word: string;
  translation: string;
  options: string[];
  correctIndex: number;
}

export default function ChallengePage() {
  const t = useTranslations('challenge');
  const [words, setWords] = useState<ChallengeWord[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [isStarted, setIsStarted] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Shuffle array helper
  const shuffleArray = useCallback(<T,>(array: T[]): T[] => {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, []);

  // Load challenge words
  const loadWords = useCallback(async () => {
    try {
      const response = await fetch('/api/vocabulary/sets');
      if (response.ok) {
        const data = await response.json();
        const allWords: ChallengeWord[] = [];

        if (data.sets) {
          for (const set of data.sets) {
            const typedSet = set as {
              words?: Array<{ id: string; word: string; translation: string }>;
            };
            if (typedSet.words) {
              for (const w of typedSet.words) {
                allWords.push({
                  id: w.id,
                  word: w.word,
                  translation: w.translation,
                  options: [],
                  correctIndex: 0,
                });
              }
            }
          }
        }

        // Create challenge with random options
        const shuffled = shuffleArray(allWords).slice(0, 20);
        const challengeWords = shuffled.map((w, _i) => {
          const wrongOptions = allWords
            .filter((x) => x.id !== w.id)
            .slice(0, 3)
            .map((x) => x.translation);

          const options = shuffleArray([w.translation, ...wrongOptions]);
          return {
            ...w,
            options,
            correctIndex: options.indexOf(w.translation),
          };
        });

        setWords(challengeWords);
      }
    } catch (_e) {
      // noop
    } finally {
      setIsLoading(false);
    }
  }, [shuffleArray]);

  useEffect(() => {
    loadWords();
  }, [loadWords]);

  // Timer
  useEffect(() => {
    if (!isStarted || isGameOver) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setIsGameOver(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isStarted, isGameOver]);

  const handleAnswer = (index: number) => {
    if (selectedAnswer !== null) return;

    setSelectedAnswer(index);
    const isCorrect = index === words[currentIndex].correctIndex;

    if (isCorrect) {
      setScore((s) => s + 10);
      confetti({ particleCount: 30, spread: 60 });
    }

    setTimeout(() => {
      if (currentIndex < words.length - 1) {
        setCurrentIndex((i) => i + 1);
        setSelectedAnswer(null);
      } else {
        setIsGameOver(true);
      }
    }, 1000);
  };

  const startGame = () => {
    setIsStarted(true);
    setTimeLeft(60);
    setScore(0);
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setIsGameOver(false);
  };

  if (isLoading) {
    return (
      <div className="container py-12">
        <Skeleton className="h-8 w-64 mb-8" />
        <Skeleton className="h-96 rounded-xl" />
      </div>
    );
  }

  if (isGameOver) {
    return (
      <div className="container py-12 max-w-lg mx-auto text-center">
        <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-3xl p-8 border">
          <Trophy className="h-16 w-16 text-primary mx-auto mb-4" />
          <h2 className="text-3xl font-bold mb-2">{t('gameOver')}</h2>
          <p className="text-5xl font-bold text-primary my-6">
            {score} {t('points')}
          </p>
          <p className="text-muted-foreground mb-6">
            {t('questionsAnswered', { count: currentIndex + 1, total: words.length })}
          </p>
          <div className="flex gap-4 justify-center">
            <Button variant="outline" asChild>
              <Link href="/vocabulary">{t('backToVocabulary')}</Link>
            </Button>
            <Button onClick={startGame} className="gap-2">
              <Zap className="h-4 w-4" />
              {t('playAgain')}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!isStarted) {
    return (
      <div className="container py-12 max-w-lg mx-auto text-center">
        <Link
          href="/vocabulary"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          {t('backToVocabulary')}
        </Link>

        <Card className="p-8">
          <Zap className="h-16 w-16 text-primary mx-auto mb-4" />
          <h1 className="text-3xl font-bold mb-4">{t('title')}</h1>
          <p className="text-muted-foreground mb-6">{t('description')}</p>
          <div className="flex items-center justify-center gap-4 mb-6 text-sm">
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4" /> 60s
            </span>
            <span className="flex items-center gap-1">
              <Trophy className="h-4 w-4" /> {words.length} {t('questions')}
            </span>
          </div>
          <Button size="lg" onClick={startGame} className="gap-2 w-full">
            <Zap className="h-5 w-5" />
            {t('start')}
          </Button>
        </Card>
      </div>
    );
  }

  const currentWord = words[currentIndex];

  return (
    <div className="container py-8 max-w-lg mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-primary" />
          <span className="font-bold text-lg">{score}</span>
        </div>
        <div className="text-sm text-muted-foreground">
          {currentIndex + 1} / {words.length}
        </div>
        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-orange-500" />
          <span className={`font-bold ${timeLeft <= 10 ? 'text-red-500' : ''}`}>{timeLeft}s</span>
        </div>
      </div>

      <Progress value={(currentIndex / words.length) * 100} className="h-2 mb-8" />

      {/* Question */}
      <Card className="p-6 mb-6 text-center">
        <p className="text-sm text-muted-foreground mb-2">{t('translateThis')}</p>
        <h2 className="text-3xl font-bold">{currentWord.word}</h2>
      </Card>

      {/* Options */}
      <div className="space-y-3">
        {currentWord.options.map((option, index) => {
          const isSelected = selectedAnswer === index;
          const isCorrect = index === currentWord.correctIndex;
          const showResult = selectedAnswer !== null;

          return (
            <button
              key={option}
              type="button"
              onClick={() => handleAnswer(index)}
              disabled={selectedAnswer !== null}
              className={`w-full p-4 rounded-xl border-2 text-left transition-all flex items-center justify-between
                ${showResult && isCorrect ? 'border-green-500 bg-green-50 dark:bg-green-950' : ''}
                ${showResult && isSelected && !isCorrect ? 'border-red-500 bg-red-50 dark:bg-red-950' : ''}
                ${!showResult ? 'hover:border-primary hover:bg-primary/5' : ''}
                ${!showResult && !isSelected ? 'border-muted' : ''}
              `}
            >
              <span className="font-medium">{option}</span>
              {showResult && isCorrect && <CheckCircle className="h-5 w-5 text-green-600" />}
              {showResult && isSelected && !isCorrect && (
                <XCircle className="h-5 w-5 text-red-600" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
