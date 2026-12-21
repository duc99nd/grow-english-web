'use client';

import { Card, RadioGroup, RadioGroupItem } from '@english-learning/ui';
import { Check, X } from 'lucide-react';

interface QuestionOption {
  label: string; // A, B, C, D
  text: string;
}

interface QuestionCardProps {
  questionNumber: number;
  question: string;
  options: QuestionOption[];
  imageUrl?: string;
  selectedAnswer?: string;
  correctAnswer?: string; // Only shown in review mode
  showResult?: boolean;
  onAnswer: (answer: string) => void;
  className?: string;
}

export function QuestionCard({
  questionNumber,
  question,
  options,
  imageUrl,
  selectedAnswer,
  correctAnswer,
  showResult = false,
  onAnswer,
  className = '',
}: QuestionCardProps) {
  const getOptionStyle = (optionLabel: string) => {
    if (!showResult) {
      return selectedAnswer === optionLabel
        ? 'border-primary bg-primary/10'
        : 'border-border hover:border-primary/50';
    }

    // Review mode
    if (optionLabel === correctAnswer) {
      return 'border-green-500 bg-green-50 dark:bg-green-950';
    }
    if (optionLabel === selectedAnswer && selectedAnswer !== correctAnswer) {
      return 'border-red-500 bg-red-50 dark:bg-red-950';
    }
    return 'border-border opacity-50';
  };

  return (
    <Card className={`p-6 ${className}`}>
      <div className="flex items-start gap-4 mb-4">
        <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
          {questionNumber}
        </span>
        <p className="text-lg leading-relaxed">{question}</p>
      </div>

      {imageUrl && (
        <div className="mb-4">
          <img
            src={imageUrl}
            alt={`Question ${questionNumber}`}
            className="max-w-full h-auto rounded-lg border"
          />
        </div>
      )}

      <RadioGroup
        value={selectedAnswer}
        onValueChange={onAnswer}
        disabled={showResult}
        className="space-y-3"
      >
        {options.map((option) => (
          <label
            key={option.label}
            htmlFor={`q${questionNumber}-${option.label}`}
            className={`flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-all ${getOptionStyle(option.label)}`}
          >
            <RadioGroupItem value={option.label} id={`q${questionNumber}-${option.label}`} />
            <span className="font-bold text-muted-foreground">{option.label}.</span>
            <span className="flex-1">{option.text}</span>
            {showResult && option.label === correctAnswer && (
              <Check className="h-5 w-5 text-green-600" />
            )}
            {showResult && option.label === selectedAnswer && selectedAnswer !== correctAnswer && (
              <X className="h-5 w-5 text-red-600" />
            )}
          </label>
        ))}
      </RadioGroup>
    </Card>
  );
}

// Compact version for answer sheet
export function QuestionBubble({
  number,
  isAnswered,
  isActive,
  isFlagged,
  onClick,
}: {
  number: number;
  isAnswered: boolean;
  isActive: boolean;
  isFlagged?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        w-9 h-9 rounded-lg text-sm font-medium transition-all
        ${isActive ? 'ring-2 ring-primary ring-offset-2' : ''}
        ${isAnswered ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'}
        ${isFlagged ? 'ring-2 ring-orange-500' : ''}
      `}
    >
      {number}
    </button>
  );
}
