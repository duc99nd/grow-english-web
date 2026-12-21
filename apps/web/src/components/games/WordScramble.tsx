'use client';

import { Button, Input } from '@english-learning/ui';
import confetti from 'canvas-confetti';
import { CheckCircle, HelpCircle, RefreshCw, SkipForward, Trophy } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';

interface ScrambleWord {
  id: string;
  word: string;
  hint?: string;
}

interface WordScrambleProps {
  words: ScrambleWord[];
  onComplete?: (result: {
    score: number;
    time: number;
    accuracy: number;
    correct: number;
    total: number;
  }) => void;
  onCancel?: () => void;
}

function scrambleWord(word: string): string {
  const chars = word.toLowerCase().split('');
  // Fisher-Yates shuffle
  for (let i = chars.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  // Make sure it's actually scrambled
  if (chars.join('') === word.toLowerCase()) {
    return scrambleWord(word);
  }
  return chars.join('');
}

export function WordScramble({ words, onComplete, onCancel }: WordScrambleProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [startTime] = useState(Date.now());
  const [isComplete, setIsComplete] = useState(false);

  const currentWord = words[currentIndex];
  const scrambled = useMemo(() => {
    if (!currentWord) return '';
    return scrambleWord(currentWord.word);
  }, [currentWord]);

  // Pre-compute scrambled chars with unique IDs to avoid array index key lint
  const scrambledChars = useMemo(() => {
    return scrambled.split('').map((char, position) => ({
      id: `${currentWord?.id || 'word'}-pos-${position}`,
      char,
    }));
  }, [scrambled, currentWord?.id]);

  const checkAnswer = useCallback(() => {
    if (!currentWord) return;

    const isCorrect = userInput.toLowerCase().trim() === currentWord.word.toLowerCase();
    setFeedback(isCorrect ? 'correct' : 'wrong');

    if (isCorrect) {
      setScore((s) => s + (showHint ? 5 : 10)); // Less points if hint used
      setCorrectCount((c) => c + 1);
    }

    const handleGameComplete = (isCurrentCorrect: boolean) => {
      setIsComplete(true);
      const finalCorrect = correctCount + (isCurrentCorrect ? 1 : 0);
      if (finalCorrect === words.length) {
        confetti({ particleCount: 100, spread: 70 });
      }
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      const accuracy = Math.round((finalCorrect / words.length) * 100);
      onComplete?.({
        score: score + (isCurrentCorrect ? (showHint ? 5 : 10) : 0),
        time: elapsed,
        accuracy,
        correct: finalCorrect,
        total: words.length,
      });
    };

    setTimeout(() => {
      setFeedback(null);
      setUserInput('');
      setShowHint(false);

      if (currentIndex < words.length - 1) {
        setCurrentIndex((i) => i + 1);
      } else {
        handleGameComplete(isCorrect);
      }
    }, 800);
  }, [
    currentWord,
    userInput,
    showHint,
    currentIndex,
    words.length,
    correctCount,
    score,
    startTime,
    onComplete,
  ]);

  const skipWord = () => {
    setUserInput('');
    setShowHint(false);
    setFeedback(null);

    if (currentIndex < words.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      setIsComplete(true);
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      const accuracy = Math.round((correctCount / words.length) * 100);
      onComplete?.({ score, time: elapsed, accuracy, correct: correctCount, total: words.length });
    }
  };

  const resetGame = () => {
    setCurrentIndex(0);
    setUserInput('');
    setScore(0);
    setCorrectCount(0);
    setShowHint(false);
    setFeedback(null);
    setIsComplete(false);
  };

  // Handle Enter key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && userInput.trim() && !feedback) {
        checkAnswer();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [userInput, feedback, checkAnswer]);

  if (isComplete) {
    const accuracy = Math.round((correctCount / words.length) * 100);
    return (
      <div className="text-center py-8">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 text-green-600 mb-4">
          <Trophy className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-bold mb-2">
          {accuracy >= 80
            ? 'Excellent! 🎉'
            : accuracy >= 50
              ? 'Good Job! 👍'
              : 'Keep Practicing! 💪'}
        </h2>
        <div className="flex justify-center gap-6 text-sm text-muted-foreground mb-6">
          <span>
            Score: <strong className="text-primary">{score}</strong>
          </span>
          <span>
            Correct:{' '}
            <strong>
              {correctCount}/{words.length}
            </strong>
          </span>
          <span>
            Accuracy: <strong>{accuracy}%</strong>
          </span>
        </div>
        <div className="flex gap-3 justify-center">
          <Button variant="outline" onClick={onCancel}>
            Back
          </Button>
          <Button onClick={resetGame} className="gap-2">
            <RefreshCw className="w-4 h-4" />
            Play Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Progress bar */}
      <div className="space-y-1">
        <div className="flex justify-between text-sm">
          <span>
            Word {currentIndex + 1} of {words.length}
          </span>
          <span className="flex items-center gap-1">
            <Trophy className="w-4 h-4 text-primary" />
            <strong>{score}</strong>
          </span>
        </div>
        <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${(currentIndex / words.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Scrambled word display */}
      <div className="text-center py-8">
        <p className="text-xs uppercase tracking-wide text-muted-foreground mb-2">
          Unscramble this word
        </p>
        <div className="flex justify-center gap-2 mb-4">
          {scrambledChars.map(({ id, char }) => (
            <span
              key={id}
              className="w-10 h-12 flex items-center justify-center bg-primary/10 text-primary text-2xl font-bold rounded-lg border-2 border-primary/30"
            >
              {char.toUpperCase()}
            </span>
          ))}
        </div>

        {/* Hint */}
        {currentWord?.hint && (
          <button
            type="button"
            onClick={() => setShowHint(true)}
            className="text-sm text-muted-foreground hover:text-primary flex items-center gap-1 mx-auto"
          >
            <HelpCircle className="w-4 h-4" />
            {showHint ? currentWord.hint : 'Show hint (−5 pts)'}
          </button>
        )}
      </div>

      {/* Input */}
      <div className="space-y-4">
        <div className="relative">
          <Input
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder="Type your answer..."
            className={`text-center text-lg py-6 ${
              feedback === 'correct'
                ? 'border-green-500 bg-green-50'
                : feedback === 'wrong'
                  ? 'border-red-500 bg-red-50'
                  : ''
            }`}
            disabled={feedback !== null}
            autoFocus
          />
          {feedback && (
            <div
              className={`absolute right-3 top-1/2 -translate-y-1/2 ${
                feedback === 'correct' ? 'text-green-600' : 'text-red-600'
              }`}
            >
              {feedback === 'correct' ? (
                <CheckCircle className="w-6 h-6" />
              ) : (
                <span className="text-sm">
                  Correct: <strong>{currentWord?.word}</strong>
                </span>
              )}
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <Button variant="outline" onClick={skipWord} className="flex-1 gap-2">
            <SkipForward className="w-4 h-4" />
            Skip
          </Button>
          <Button
            onClick={checkAnswer}
            disabled={!userInput.trim() || feedback !== null}
            className="flex-1"
          >
            Check Answer
          </Button>
        </div>
      </div>
    </div>
  );
}
