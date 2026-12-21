'use client';

import { type PracticeItem, useDailyPractice, useSubmitPracticeAnswer } from '@/hooks/use-grammar';
import { useIsAuthenticated } from '@/stores';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Progress,
  Skeleton,
  cn,
} from '@english-learning/ui';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Flame,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

type AnswerResult = {
  isCorrect: boolean;
  correctAnswer: string | string[];
  explanationVi: string;
  srs?: { previousBox: number; newBox: number; nextDueAt: string };
};

export default function GrammarPracticePage() {
  const t = useTranslations('grammar');
  const router = useRouter();
  const isAuthenticated = useIsAuthenticated();

  const { data, isLoading, refetch } = useDailyPractice();
  const submitAnswer = useSubmitPracticeAnswer();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | string[] | null>(null);
  const [result, setResult] = useState<AnswerResult | null>(null);
  const [_completedItems, setCompletedItems] = useState<Set<string>>(new Set());
  const [sessionStats, setSessionStats] = useState({ correct: 0, wrong: 0 });
  const [showComplete, setShowComplete] = useState(false);

  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/grammar');
    }
  }, [isAuthenticated, router]);

  const items = data?.items || [];
  const currentItem = items[currentIndex];
  const progress = items.length > 0 ? ((currentIndex + 1) / items.length) * 100 : 0;

  const handleSelectAnswer = (answer: string) => {
    if (result) return;
    setSelectedAnswer(answer);
  };

  const handleSubmit = async () => {
    if (!currentItem || !selectedAnswer) return;

    try {
      const response = await submitAnswer.mutateAsync({
        itemId: currentItem.id,
        lessonId: currentItem.lessonId,
        answer: selectedAnswer,
      });

      setResult(response);
      setCompletedItems((prev) => new Set(prev).add(currentItem.id));
      setSessionStats((prev) => ({
        correct: prev.correct + (response.isCorrect ? 1 : 0),
        wrong: prev.wrong + (response.isCorrect ? 0 : 1),
      }));
    } catch (error) {
      console.error('Failed to submit answer:', error);
    }
  };

  const handleNext = () => {
    if (currentIndex < items.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setSelectedAnswer(null);
      setResult(null);
    } else {
      setShowComplete(true);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setResult(null);
    setCompletedItems(new Set());
    setSessionStats({ correct: 0, wrong: 0 });
    setShowComplete(false);
    refetch();
  };

  if (!isAuthenticated) {
    return null;
  }

  if (isLoading) {
    return (
      <div className="container py-8 max-w-2xl">
        <Skeleton className="h-8 w-48 mb-6" />
        <Skeleton className="h-4 w-full mb-4" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container py-8 max-w-2xl">
        <Link href="/grammar">
          <Button variant="ghost" className="mb-6 gap-2">
            <ArrowLeft className="h-4 w-4" /> {t('practice.back')}
          </Button>
        </Link>

        <Card className="text-center py-12">
          <CardContent>
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trophy className="h-8 w-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold mb-2">{t('practice.allDone')}</h2>
            <p className="text-muted-foreground mb-6">{t('practice.allDoneDesc')}</p>
            <Link href="/grammar">
              <Button>{t('practice.learnMore')}</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (showComplete) {
    const accuracy = Math.round(
      (sessionStats.correct / (sessionStats.correct + sessionStats.wrong)) * 100
    );

    return (
      <div className="container py-8 max-w-2xl">
        <Card className="text-center py-12">
          <CardContent className="space-y-6">
            <div className="w-20 h-20 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mx-auto">
              <Trophy className="h-10 w-10 text-white" />
            </div>

            <div>
              <h2 className="text-3xl font-bold mb-2">{t('practice.sessionComplete')}</h2>
              <p className="text-muted-foreground">{t('practice.greatJob')}</p>
            </div>

            <div className="grid grid-cols-3 gap-4 py-4">
              <div className="text-center">
                <p className="text-3xl font-bold text-green-600">{sessionStats.correct}</p>
                <p className="text-sm text-muted-foreground">{t('practice.correct')}</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-red-500">{sessionStats.wrong}</p>
                <p className="text-sm text-muted-foreground">{t('practice.wrong')}</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-primary">{accuracy}%</p>
                <p className="text-sm text-muted-foreground">{t('practice.accuracy')}</p>
              </div>
            </div>

            <div className="flex justify-center gap-3 pt-4">
              <Button variant="outline" onClick={handleRestart} className="gap-2">
                <RotateCcw className="h-4 w-4" />
                {t('practice.practiceAgain')}
              </Button>
              <Link href="/grammar">
                <Button className="gap-2">
                  <Sparkles className="h-4 w-4" />
                  {t('practice.continueLearning')}
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container py-8 max-w-2xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <Link href="/grammar">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="h-4 w-4" /> {t('practice.back')}
          </Button>
        </Link>
        <div className="flex items-center gap-2">
          <Flame className="h-5 w-5 text-orange-500" />
          <span className="font-medium">{t('practice.dailyPractice')}</span>
        </div>
      </div>

      {/* Progress */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-muted-foreground">
            {t('practice.question')} {currentIndex + 1} / {items.length}
          </span>
          <div className="flex items-center gap-4 text-sm">
            <span className="text-green-600">✓ {sessionStats.correct}</span>
            <span className="text-red-500">✗ {sessionStats.wrong}</span>
          </div>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* Practice Card */}
      {currentItem && (
        <PracticeCard
          item={currentItem}
          selectedAnswer={selectedAnswer}
          result={result}
          onSelectAnswer={handleSelectAnswer}
          onSubmit={handleSubmit}
          onNext={handleNext}
          isSubmitting={submitAnswer.isPending}
        />
      )}
    </div>
  );
}

// Practice Card Component
function PracticeCard({
  item,
  selectedAnswer,
  result,
  onSelectAnswer,
  onSubmit,
  onNext,
  isSubmitting,
}: {
  item: PracticeItem;
  selectedAnswer: string | string[] | null;
  result: AnswerResult | null;
  onSelectAnswer: (answer: string) => void;
  onSubmit: () => void;
  onNext: () => void;
  isSubmitting: boolean;
}) {
  const t = useTranslations('grammar');

  const renderPracticeContent = () => {
    switch (item.type) {
      case 'MULTIPLE_CHOICE':
        return (
          <div className="space-y-3">
            {item.choices?.map((choice, index) => {
              const isSelected = selectedAnswer === choice;
              const isCorrect = result && result.correctAnswer === choice;
              const isWrong = result && isSelected && !result.isCorrect;

              return (
                <button
                  key={choice}
                  type="button"
                  onClick={() => onSelectAnswer(choice)}
                  disabled={!!result}
                  className={cn(
                    'w-full p-4 rounded-lg border-2 text-left transition-all',
                    !result && isSelected && 'border-primary bg-primary/5',
                    !result && !isSelected && 'hover:border-primary/50',
                    isCorrect && 'border-green-500 bg-green-50 dark:bg-green-900/20',
                    isWrong && 'border-red-500 bg-red-50 dark:bg-red-900/20'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        'w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium',
                        isCorrect && 'bg-green-500 text-white',
                        isWrong && 'bg-red-500 text-white',
                        !result && isSelected && 'bg-primary text-primary-foreground',
                        !result && !isSelected && 'bg-muted'
                      )}
                    >
                      {isCorrect ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : isWrong ? (
                        <XCircle className="h-4 w-4" />
                      ) : (
                        String.fromCharCode(65 + index)
                      )}
                    </span>
                    <span>{choice}</span>
                  </div>
                </button>
              );
            })}
          </div>
        );

      case 'FILL_BLANK':
        return (
          <div className="space-y-4">
            <input
              type="text"
              value={(selectedAnswer as string) || ''}
              onChange={(e) => onSelectAnswer(e.target.value)}
              disabled={!!result}
              placeholder={t('practice.typeAnswer')}
              className={cn(
                'w-full p-4 rounded-lg border-2 text-lg',
                result?.isCorrect && 'border-green-500 bg-green-50 dark:bg-green-900/20',
                result && !result.isCorrect && 'border-red-500 bg-red-50 dark:bg-red-900/20'
              )}
            />
            {result && !result.isCorrect && (
              <p className="text-green-600 font-medium">
                {t('practice.correctAnswer')}: {result.correctAnswer}
              </p>
            )}
          </div>
        );

      case 'ERROR_CORRECTION':
        return (
          <div className="space-y-4">
            <p className="text-muted-foreground text-sm">{t('practice.findError')}</p>
            <textarea
              value={(selectedAnswer as string) || ''}
              onChange={(e) => onSelectAnswer(e.target.value)}
              disabled={!!result}
              placeholder={t('practice.writeCorrected')}
              rows={3}
              className={cn(
                'w-full p-4 rounded-lg border-2 resize-none',
                result?.isCorrect && 'border-green-500 bg-green-50 dark:bg-green-900/20',
                result && !result.isCorrect && 'border-red-500 bg-red-50 dark:bg-red-900/20'
              )}
            />
            {result && !result.isCorrect && (
              <p className="text-green-600 font-medium">
                {t('practice.correctAnswer')}: {result.correctAnswer}
              </p>
            )}
          </div>
        );

      case 'WORD_REORDER': {
        // For word reorder, choices contains shuffled words
        const words = item.choices || [];
        const selectedWords = (selectedAnswer as string)?.split(' ') || [];

        return (
          <div className="space-y-4">
            <p className="text-muted-foreground text-sm">{t('practice.reorderWords')}</p>

            {/* Selected words area */}
            <div className="min-h-[60px] p-4 rounded-lg border-2 border-dashed bg-muted/30">
              {selectedWords.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {selectedWords.map((word) => (
                    <Badge
                      key={`selected-${word}`}
                      variant="default"
                      className="cursor-pointer text-base py-1 px-3"
                      onClick={() => {
                        if (!result) {
                          const idx = selectedWords.indexOf(word);
                          const newWords = selectedWords.filter((_, i) => i !== idx);
                          onSelectAnswer(newWords.join(' '));
                        }
                      }}
                    >
                      {word}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center">{t('practice.clickWords')}</p>
              )}
            </div>

            {/* Available words */}
            <div className="flex flex-wrap gap-2">
              {words
                .filter((w) => !selectedWords.includes(w))
                .map((word) => (
                  <Badge
                    key={`word-${word}`}
                    variant="outline"
                    className={cn(
                      'cursor-pointer text-base py-1 px-3 hover:bg-primary hover:text-primary-foreground',
                      result && 'pointer-events-none'
                    )}
                    onClick={() => {
                      if (!result) {
                        const newAnswer = selectedAnswer ? `${selectedAnswer} ${word}` : word;
                        onSelectAnswer(newAnswer);
                      }
                    }}
                  >
                    {word}
                  </Badge>
                ))}
            </div>

            {result && !result.isCorrect && (
              <p className="text-green-600 font-medium">
                {t('practice.correctAnswer')}:{' '}
                {Array.isArray(result.correctAnswer)
                  ? result.correctAnswer.join(' ')
                  : result.correctAnswer}
              </p>
            )}
          </div>
        );
      }

      default:
        return null;
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <Badge variant="secondary" className="gap-1">
            {item.type === 'MULTIPLE_CHOICE' && t('practice.multipleChoice')}
            {item.type === 'FILL_BLANK' && t('practice.fillBlank')}
            {item.type === 'ERROR_CORRECTION' && t('practice.errorCorrection')}
            {item.type === 'WORD_REORDER' && t('practice.wordReorder')}
          </Badge>
          {item.box && (
            <Badge variant="outline" className="gap-1">
              Box {item.box}/5
            </Badge>
          )}
        </div>
        <CardTitle className="text-xl mt-4">{item.prompt}</CardTitle>
        {item.promptVi && <CardDescription>{item.promptVi}</CardDescription>}
      </CardHeader>

      <CardContent className="space-y-6">
        {renderPracticeContent()}

        {/* Explanation */}
        {result && (
          <div
            className={cn(
              'p-4 rounded-lg border-l-4',
              result.isCorrect
                ? 'bg-green-50 dark:bg-green-900/20 border-green-500'
                : 'bg-amber-50 dark:bg-amber-900/20 border-amber-500'
            )}
          >
            <div className="flex items-start gap-2">
              <Lightbulb className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium mb-1">
                  {result.isCorrect ? t('practice.correct') : t('practice.incorrect')}
                </p>
                <p className="text-muted-foreground text-sm">{result.explanationVi}</p>
                {result.srs && (
                  <p className="text-xs text-muted-foreground mt-2">
                    SRS: Box {result.srs.previousBox} → Box {result.srs.newBox}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t">
          {!result ? (
            <Button onClick={onSubmit} disabled={!selectedAnswer || isSubmitting} className="gap-2">
              {isSubmitting ? t('practice.checking') : t('practice.checkAnswer')}
            </Button>
          ) : (
            <Button onClick={onNext} className="gap-2">
              {t('practice.next')}
              <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
