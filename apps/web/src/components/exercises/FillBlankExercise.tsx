'use client';

import { Button, Card, Input } from '@english-learning/ui';
import { Check, X } from 'lucide-react';
import { useState } from 'react';

interface FillBlankExerciseProps {
  question: string; // Text with {{blank}} placeholders
  instructions?: string;
  onSubmit: (answer: string) => Promise<{
    isCorrect: boolean;
    correctAnswer: string | string[];
    explanation?: string;
    earnedXP: number;
  }>;
  disabled?: boolean;
}

export function FillBlankExercise({
  question,
  instructions,
  onSubmit,
  disabled = false,
}: FillBlankExerciseProps) {
  const [answer, setAnswer] = useState('');
  const [result, setResult] = useState<{
    isCorrect: boolean;
    correctAnswer: string | string[];
    explanation?: string;
    earnedXP: number;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!answer.trim() || loading) return;

    setLoading(true);
    try {
      const res = await onSubmit(answer.trim());
      setResult(res);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !result) {
      handleSubmit();
    }
  };

  // Parse question and replace {{blank}} with input
  const renderQuestion = () => {
    const parts = question.split('{{blank}}');

    if (parts.length === 1) {
      return <p className="text-lg mb-4">{question}</p>;
    }

    return (
      <p className="text-lg mb-4 leading-relaxed">
        {parts.map((part, index) => (
          <span key={`part-${part.slice(0, 10)}-${index}`}>
            {part}
            {index < parts.length - 1 && (
              <Input
                type="text"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={!!result || disabled}
                className={`inline-block w-32 mx-1 ${
                  result
                    ? result.isCorrect
                      ? 'border-green-500 bg-green-50'
                      : 'border-red-500 bg-red-50'
                    : ''
                }`}
                placeholder="..."
              />
            )}
          </span>
        ))}
      </p>
    );
  };

  return (
    <Card className="p-6">
      {instructions && <p className="text-sm text-muted-foreground mb-3">{instructions}</p>}

      {renderQuestion()}

      {/* Alternative: separate input if no {{blank}} in question */}
      {!question.includes('{{blank}}') && (
        <Input
          type="text"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={!!result || disabled}
          className="mb-4"
          placeholder="Nhập câu trả lời..."
        />
      )}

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
                <span className="text-red-700 dark:text-red-400">
                  Sai rồi! Đáp án đúng:{' '}
                  {Array.isArray(result.correctAnswer)
                    ? result.correctAnswer.join(' / ')
                    : result.correctAnswer}
                </span>
              </>
            )}
          </div>
          {result.explanation && (
            <p className="text-sm text-muted-foreground">{result.explanation}</p>
          )}
        </div>
      ) : (
        <Button onClick={handleSubmit} disabled={!answer.trim() || loading} className="w-full">
          {loading ? 'Đang kiểm tra...' : 'Kiểm tra đáp án'}
        </Button>
      )}
    </Card>
  );
}
