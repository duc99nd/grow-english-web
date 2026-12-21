'use client';

import { Link } from '@/i18n/routing';
import { Button, Card, CardContent, CardHeader, CardTitle, Progress } from '@english-learning/ui';
import { ArrowLeft, Check, Clock, Trophy, X, Zap } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useState } from 'react';

// Sample quiz data - in production, fetch from API
const sampleQuestions = [
  {
    word: 'Abandon',
    definition: 'To give up completely',
    options: ['Bỏ rơi', 'Tiếp tục', 'Bắt đầu', 'Hoàn thành'],
    correct: 0,
  },
  {
    word: 'Beautiful',
    definition: 'Pleasing to the senses',
    options: ['Xấu xí', 'Đẹp đẽ', 'Bình thường', 'Lạ lùng'],
    correct: 1,
  },
  {
    word: 'Opportunity',
    definition: 'A favorable circumstance',
    options: ['Thử thách', 'Khó khăn', 'Cơ hội', 'Thất bại'],
    correct: 2,
  },
  {
    word: 'Environment',
    definition: 'The surroundings or conditions',
    options: ['Thiên nhiên', 'Công nghệ', 'Xã hội', 'Môi trường'],
    correct: 3,
  },
  {
    word: 'Communicate',
    definition: 'Share or exchange information',
    options: ['Giao tiếp', 'Im lặng', 'Nghe', 'Viết'],
    correct: 0,
  },
];

export default function QuizGamePage() {
  const t = useTranslations('games.quiz');
  const [gameState, setGameState] = useState<'intro' | 'playing' | 'result'>('intro');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [timeLeft, setTimeLeft] = useState(15);
  const [streak, setStreak] = useState(0);

  const currentQuestion = sampleQuestions[currentIndex];
  const progress = ((currentIndex + 1) / sampleQuestions.length) * 100;

  // Timer
  useEffect(() => {
    if (gameState !== 'playing' || showResult) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleTimeout();
          return 15;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameState, showResult]);

  const handleTimeout = useCallback(() => {
    setShowResult(true);
    setStreak(0);
    setTimeout(() => nextQuestion(), 1500);
  }, []);

  const handleAnswer = (index: number) => {
    if (showResult) return;

    setSelectedAnswer(index);
    setShowResult(true);

    if (index === currentQuestion.correct) {
      const timeBonus = Math.floor(timeLeft / 3);
      const streakBonus = streak >= 3 ? 10 : 0;
      setScore((prev) => prev + 10 + timeBonus + streakBonus);
      setStreak((prev) => prev + 1);
    } else {
      setStreak(0);
    }

    setTimeout(() => nextQuestion(), 1500);
  };

  const nextQuestion = () => {
    if (currentIndex < sampleQuestions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedAnswer(null);
      setShowResult(false);
      setTimeLeft(15);
    } else {
      setGameState('result');
    }
  };

  const startGame = () => {
    setGameState('playing');
    setCurrentIndex(0);
    setScore(0);
    setStreak(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setTimeLeft(15);
  };

  const getOptionClass = (index: number) => {
    if (!showResult) {
      return 'bg-card hover:bg-accent border-2 border-transparent hover:border-primary/50';
    }
    if (index === currentQuestion.correct) {
      return 'bg-green-100 dark:bg-green-900/30 border-2 border-green-500';
    }
    if (index === selectedAnswer && index !== currentQuestion.correct) {
      return 'bg-red-100 dark:bg-red-900/30 border-2 border-red-500';
    }
    return 'bg-muted/50 border-2 border-transparent opacity-50';
  };

  if (gameState === 'intro') {
    return (
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <Link
          href="/games"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          {t('back')}
        </Link>

        <Card className="text-center">
          <CardHeader>
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 mx-auto mb-4 flex items-center justify-center">
              <Zap className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-2xl">{t('title')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-muted-foreground">{t('instructions')}</p>
            <div className="grid grid-cols-3 gap-4 text-center py-4">
              <div>
                <div className="text-2xl font-bold">{sampleQuestions.length}</div>
                <div className="text-sm text-muted-foreground">{t('questions')}</div>
              </div>
              <div>
                <div className="text-2xl font-bold">15s</div>
                <div className="text-sm text-muted-foreground">{t('perQuestion')}</div>
              </div>
              <div>
                <div className="text-2xl font-bold">+10</div>
                <div className="text-sm text-muted-foreground">{t('pointsEach')}</div>
              </div>
            </div>
            <Button size="lg" className="w-full" onClick={startGame}>
              {t('startGame')}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (gameState === 'result') {
    const percentage = (score / (sampleQuestions.length * 15)) * 100;
    return (
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <Card className="text-center">
          <CardHeader>
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 mx-auto mb-4 flex items-center justify-center">
              <Trophy className="w-10 h-10 text-white" />
            </div>
            <CardTitle className="text-2xl">{t('complete')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-5xl font-bold text-primary">{score}</div>
            <p className="text-lg text-muted-foreground">{t('points')}</p>

            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="bg-muted/50 rounded-lg p-4">
                <div className="text-xl font-bold">{Math.round(percentage)}%</div>
                <div className="text-sm text-muted-foreground">{t('accuracy')}</div>
              </div>
              <div className="bg-muted/50 rounded-lg p-4">
                <div className="text-xl font-bold">+{Math.floor(score / 10)}</div>
                <div className="text-sm text-muted-foreground">XP</div>
              </div>
            </div>

            <div className="flex gap-4">
              <Button variant="outline" className="flex-1" asChild>
                <Link href="/games">{t('backToGames')}</Link>
              </Button>
              <Button className="flex-1" onClick={startGame}>
                {t('playAgain')}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <Link href="/games" className="text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex items-center gap-4">
          {streak >= 3 && (
            <span className="text-orange-500 font-bold flex items-center gap-1">🔥 {streak}</span>
          )}
          <span className="font-bold">{score} pts</span>
        </div>
      </div>

      {/* Progress */}
      <div className="mb-6">
        <div className="flex justify-between text-sm text-muted-foreground mb-2">
          <span>
            {t('question')} {currentIndex + 1}/{sampleQuestions.length}
          </span>
          <span className={`flex items-center gap-1 ${timeLeft <= 5 ? 'text-red-500' : ''}`}>
            <Clock className="w-4 h-4" />
            {timeLeft}s
          </span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* Question Card */}
      <Card className="mb-6">
        <CardContent className="pt-6 text-center">
          <div className="text-sm text-muted-foreground mb-2">{t('translate')}</div>
          <h2 className="text-3xl font-bold mb-2">{currentQuestion.word}</h2>
          <p className="text-muted-foreground">{currentQuestion.definition}</p>
        </CardContent>
      </Card>

      {/* Options */}
      <div className="grid grid-cols-1 gap-3">
        {currentQuestion.options.map((option, index) => (
          <button
            type="button"
            key={option}
            onClick={() => handleAnswer(index)}
            disabled={showResult}
            className={`p-4 rounded-xl text-left transition-all flex items-center justify-between ${getOptionClass(index)}`}
          >
            <span className="font-medium">{option}</span>
            {showResult && index === currentQuestion.correct && (
              <Check className="w-5 h-5 text-green-600" />
            )}
            {showResult && index === selectedAnswer && index !== currentQuestion.correct && (
              <X className="w-5 h-5 text-red-600" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
