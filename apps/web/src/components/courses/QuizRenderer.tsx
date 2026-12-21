'use client';

import { Button, cn } from '@english-learning/ui';
import { ArrowRight, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { useState } from 'react';

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number; // Index of correct option
  explanation?: string;
}

interface QuizRendererProps {
  questions: QuizQuestion[];
  onComplete: (score: number) => void;
  onNext?: () => void; // Go to next lesson
}

export function QuizRenderer({ questions, onComplete, onNext }: QuizRendererProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isChecked, setIsChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);

  const currentQuestion = questions[currentIndex];
  const isCorrect = selectedOption === currentQuestion.correctAnswer;

  const handleCheck = () => {
    if (selectedOption === null) return;
    setIsChecked(true);
    if (isCorrect) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setIsChecked(false);
    } else {
      setShowResult(true);
      onComplete(score + (isCorrect ? 1 : 0)); // Add last point if correct
    }
  };

  const handleRetry = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsChecked(false);
    setScore(0);
    setShowResult(false);
  };

  if (showResult) {
    const percentage = Math.round((score / questions.length) * 100);
    const passed = percentage >= 80;

    return (
      <div className="w-full h-full min-h-[400px] flex flex-col items-center justify-center p-8 text-center bg-card rounded-lg border shadow-sm">
        <div className="mb-6">
          {passed ? (
            <div className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10 text-green-600 dark:text-green-400" />
            </div>
          ) : (
            <div className="w-20 h-20 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center mx-auto">
              <RotateCcw className="w-10 h-10 text-orange-600 dark:text-orange-400" />
            </div>
          )}
        </div>

        <h2 className="text-2xl font-bold mb-2">
          {passed ? 'Assessment Completed!' : 'Keep Practicing!'}
        </h2>
        <p className="text-muted-foreground mb-6">
          You scored {score}/{questions.length} ({percentage}%)
        </p>

        <div className="flex gap-4">
          <Button variant="outline" onClick={handleRetry}>
            Try Again
          </Button>
          {passed && onNext && (
            <Button onClick={onNext} className="gap-2">
              Next Lesson <ArrowRight className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-4 md:p-8">
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between text-sm text-muted-foreground mb-2">
          <span>
            Question {currentIndex + 1} of {questions.length}
          </span>
          <span>Score: {score}</span>
        </div>
        <div className="h-2 bg-secondary rounded-full overflow-hidden">
          <div
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <h3 className="text-xl font-semibold mb-6">{currentQuestion.question}</h3>

      {/* Options */}
      <div className="space-y-3 mb-8">
        {currentQuestion.options.map((option, index) => {
          const isSelected = selectedOption === index;
          const isAnswerCorrect = index === currentQuestion.correctAnswer;

          let optionClass = 'w-full p-4 text-left border rounded-lg transition-all hover:bg-accent';

          if (isChecked) {
            if (isAnswerCorrect) {
              optionClass =
                'w-full p-4 text-left border-2 border-green-500 bg-green-50 dark:bg-green-900/10 text-green-700 dark:text-green-300 pointer-events-none';
            } else if (isSelected && !isAnswerCorrect) {
              optionClass =
                'w-full p-4 text-left border-2 border-red-500 bg-red-50 dark:bg-red-900/10 text-red-700 dark:text-red-300 pointer-events-none';
            } else {
              optionClass = 'w-full p-4 text-left border opacity-50 pointer-events-none';
            }
          } else if (isSelected) {
            optionClass = 'w-full p-4 text-left border-2 border-primary bg-primary/5';
          }

          return (
            <button
              type="button"
              key={option}
              className={optionClass}
              onClick={() => setSelectedOption(index)}
              disabled={isChecked}
            >
              <div className="flex items-center justify-between">
                <span>{option}</span>
                {isChecked && isAnswerCorrect && (
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                )}
                {isChecked && isSelected && !isAnswerCorrect && (
                  <XCircle className="w-5 h-5 text-red-500" />
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Footer / Actions */}
      <div className="border-t pt-6 flex justify-between items-center">
        {!isChecked ? (
          <Button
            size="lg"
            className="w-full md:w-auto ml-auto"
            onClick={handleCheck}
            disabled={selectedOption === null}
          >
            Check Answer
          </Button>
        ) : (
          <div
            className={cn(
              'w-full flex items-center justify-between p-4 rounded-lg animate-in slide-in-from-bottom-2',
              isCorrect ? 'bg-green-100 dark:bg-green-900/20' : 'bg-red-100 dark:bg-red-900/20'
            )}
          >
            <div className="flex gap-3">
              <div
                className={cn(
                  'w-8 h-8 rounded-full flex items-center justify-center shrink-0',
                  isCorrect ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
                )}
              >
                {isCorrect ? <CheckCircle2 className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
              </div>
              <div>
                <p
                  className={cn(
                    'font-bold',
                    isCorrect
                      ? 'text-green-700 dark:text-green-300'
                      : 'text-red-700 dark:text-red-300'
                  )}
                >
                  {isCorrect ? 'Correct!' : 'Incorrect'}
                </p>
                {!isCorrect && (
                  <p className="text-sm text-muted-foreground">
                    The correct answer is: {currentQuestion.options[currentQuestion.correctAnswer]}
                  </p>
                )}
                {currentQuestion.explanation && (
                  <p className="text-sm mt-1">{currentQuestion.explanation}</p>
                )}
              </div>
            </div>
            <Button onClick={handleNext}>
              {currentIndex < questions.length - 1 ? 'Next Question' : 'Finish'}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
