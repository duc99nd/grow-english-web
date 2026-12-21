'use client';

import { Button, Card, RadioGroup, RadioGroupItem } from '@english-learning/ui';
import { Check, X } from 'lucide-react';
import { useState } from 'react';

interface QuizExerciseProps {
  question: string;
  options: string[];
  instructions?: string;
  onSubmit: (answer: string) => Promise<{
    isCorrect: boolean;
    correctAnswer: string;
    explanation?: string;
    earnedXP: number;
  }>;
  disabled?: boolean;
}

export function QuizExercise({
  question,
  options,
  instructions,
  onSubmit,
  disabled = false,
}: QuizExerciseProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<string>('');
  const [result, setResult] = useState<{
    isCorrect: boolean;
    correctAnswer: string;
    explanation?: string;
    earnedXP: number;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!selectedAnswer || loading) return;

    setLoading(true);
    try {
      const res = await onSubmit(selectedAnswer);
      setResult(res);
    } finally {
      setLoading(false);
    }
  };

  const getOptionStyle = (optionLabel: string) => {
    if (!result) {
      return selectedAnswer === optionLabel
        ? 'border-primary bg-primary/10'
        : 'border-border hover:border-primary/50';
    }

    if (optionLabel === result.correctAnswer) {
      return 'border-green-500 bg-green-50 dark:bg-green-950';
    }
    if (optionLabel === selectedAnswer && !result.isCorrect) {
      return 'border-red-500 bg-red-50 dark:bg-red-950';
    }
    return 'border-border opacity-50';
  };

  return (
    <Card className="p-6">
      {instructions && <p className="text-sm text-muted-foreground mb-3">{instructions}</p>}

      <p className="text-lg font-medium mb-4">{question}</p>

      <RadioGroup
        value={selectedAnswer}
        onValueChange={setSelectedAnswer}
        disabled={!!result || disabled}
        className="space-y-3 mb-4"
      >
        {options.map((option, index) => {
          const label = String.fromCharCode(65 + index);
          return (
            <label
              key={label}
              htmlFor={`option-${label}`}
              className={`flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-all ${getOptionStyle(label)}`}
            >
              <RadioGroupItem value={label} id={`option-${label}`} />
              <span className="font-bold text-muted-foreground">{label}.</span>
              <span className="flex-1">{option}</span>
              {result && label === result.correctAnswer && (
                <Check className="h-5 w-5 text-green-600" />
              )}
              {result && label === selectedAnswer && !result.isCorrect && (
                <X className="h-5 w-5 text-red-600" />
              )}
            </label>
          );
        })}
      </RadioGroup>

      {result ? (
        <div
          className={`p-4 rounded-lg ${result.isCorrect ? 'bg-green-100 dark:bg-green-900/20' : 'bg-red-100 dark:bg-red-900/20'}`}
        >
          <div className="flex items-center gap-2 font-semibold mb-2">
            {result.isCorrect ? (
              <>
                <Check className="h-5 w-5 text-green-600" />
                <span className="text-green-700 dark:text-green-400">
                  Chính xác! +{result.earnedXP} XP
                </span>
              </>
            ) : (
              <>
                <X className="h-5 w-5 text-red-600" />
                <span className="text-red-700 dark:text-red-400">Sai rồi!</span>
              </>
            )}
          </div>
          {result.explanation && (
            <p className="text-sm text-muted-foreground">{result.explanation}</p>
          )}
        </div>
      ) : (
        <Button onClick={handleSubmit} disabled={!selectedAnswer || loading} className="w-full">
          {loading ? 'Đang kiểm tra...' : 'Kiểm tra đáp án'}
        </Button>
      )}
    </Card>
  );
}
