'use client';

import { Button } from '@english-learning/ui';
import confetti from 'canvas-confetti';
import { CheckCircle, RefreshCw, Timer, Trophy, XCircle } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';

interface MatchingWord {
  id: string;
  word: string;
  translation: string;
}

interface MatchingGameProps {
  words: MatchingWord[];
  onComplete?: (result: { score: number; time: number; accuracy: number }) => void;
  onCancel?: () => void;
}

interface CardItem {
  id: string;
  text: string;
  type: 'word' | 'translation';
  originalId: string;
  matched: boolean;
}

export function MatchingGame({ words, onComplete, onCancel }: MatchingGameProps) {
  const [selected, setSelected] = useState<CardItem | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<Set<string>>(new Set());
  const [wrongPair, setWrongPair] = useState<[string, string] | null>(null);
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(0);
  const [startTime] = useState(Date.now());
  const [isComplete, setIsComplete] = useState(false);

  // Shuffle and create cards
  const shuffledCards = useMemo(() => {
    const wordCards: CardItem[] = words.map((w) => ({
      id: `word-${w.id}`,
      text: w.word,
      type: 'word' as const,
      originalId: w.id,
      matched: false,
    }));

    const translationCards: CardItem[] = words.map((w) => ({
      id: `trans-${w.id}`,
      text: w.translation,
      type: 'translation' as const,
      originalId: w.id,
      matched: false,
    }));

    // Shuffle both arrays
    const shuffle = <T,>(arr: T[]): T[] => {
      const a = [...arr];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    };

    return {
      words: shuffle(wordCards),
      translations: shuffle(translationCards),
    };
  }, [words]);

  const handleCardClick = useCallback(
    (card: CardItem) => {
      // Ignore if already matched or is the wrong pair indicator
      if (matchedPairs.has(card.originalId) || wrongPair) return;

      if (!selected) {
        // First selection
        setSelected(card);
      } else if (selected.id === card.id) {
        // Deselect if same card
        setSelected(null);
      } else if (selected.type === card.type) {
        // Same type - switch selection
        setSelected(card);
      } else {
        // Different type - check match
        setMoves((m) => m + 1);

        if (selected.originalId === card.originalId) {
          // Correct match!
          const newMatched = new Set(matchedPairs);
          newMatched.add(card.originalId);
          setMatchedPairs(newMatched);
          setScore((s) => s + 10);
          setSelected(null);

          // Check if game complete
          if (newMatched.size === words.length) {
            setIsComplete(true);
            confetti({ particleCount: 100, spread: 70 });

            const elapsed = Math.floor((Date.now() - startTime) / 1000);
            const accuracy = Math.round((words.length / (moves + 1)) * 100);
            onComplete?.({ score: score + 10, time: elapsed, accuracy });
          }
        } else {
          // Wrong match
          setWrongPair([selected.id, card.id]);
          setTimeout(() => {
            setWrongPair(null);
            setSelected(null);
          }, 600);
        }
      }
    },
    [selected, matchedPairs, wrongPair, words.length, moves, score, startTime, onComplete]
  );

  const resetGame = () => {
    setMatchedPairs(new Set());
    setSelected(null);
    setWrongPair(null);
    setScore(0);
    setMoves(0);
    setIsComplete(false);
  };

  const accuracy = moves > 0 ? Math.round((matchedPairs.size / moves) * 100) : 100;
  const elapsed = Math.floor((Date.now() - startTime) / 1000);

  if (isComplete) {
    return (
      <div className="text-center py-8">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 text-green-600 mb-4">
          <Trophy className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Great Job! 🎉</h2>
        <div className="flex justify-center gap-6 text-sm text-muted-foreground mb-6">
          <span>
            Score: <strong className="text-primary">{score}</strong>
          </span>
          <span>
            Moves: <strong>{moves}</strong>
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
    <div className="space-y-4">
      {/* Stats bar */}
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <Trophy className="w-4 h-4 text-primary" />
            <strong>{score}</strong>
          </span>
          <span>Moves: {moves}</span>
        </div>
        <div className="flex items-center gap-1 text-muted-foreground">
          <Timer className="w-4 h-4" />
          <span>{elapsed}s</span>
        </div>
      </div>

      {/* Game board - two columns */}
      <div className="grid grid-cols-2 gap-4">
        {/* Words column */}
        <div className="space-y-2">
          <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            English
          </h3>
          <div className="space-y-2">
            {shuffledCards.words.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => handleCardClick(card)}
                disabled={matchedPairs.has(card.originalId)}
                className={`
                  w-full p-3 rounded-lg border-2 text-left transition-all font-medium
                  ${
                    matchedPairs.has(card.originalId)
                      ? 'bg-green-50 border-green-300 text-green-700 cursor-default'
                      : selected?.id === card.id
                        ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                        : wrongPair?.includes(card.id)
                          ? 'border-red-400 bg-red-50 animate-shake'
                          : 'border-slate-200 hover:border-primary/50 hover:bg-slate-50'
                  }
                `}
              >
                <div className="flex items-center justify-between">
                  <span>{card.text}</span>
                  {matchedPairs.has(card.originalId) && (
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  )}
                  {wrongPair?.includes(card.id) && <XCircle className="w-4 h-4 text-red-500" />}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Translations column */}
        <div className="space-y-2">
          <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            Vietnamese
          </h3>
          <div className="space-y-2">
            {shuffledCards.translations.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => handleCardClick(card)}
                disabled={matchedPairs.has(card.originalId)}
                className={`
                  w-full p-3 rounded-lg border-2 text-left transition-all
                  ${
                    matchedPairs.has(card.originalId)
                      ? 'bg-green-50 border-green-300 text-green-700 cursor-default'
                      : selected?.id === card.id
                        ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                        : wrongPair?.includes(card.id)
                          ? 'border-red-400 bg-red-50 animate-shake'
                          : 'border-slate-200 hover:border-primary/50 hover:bg-slate-50'
                  }
                `}
              >
                <div className="flex items-center justify-between">
                  <span>{card.text}</span>
                  {matchedPairs.has(card.originalId) && (
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  )}
                  {wrongPair?.includes(card.id) && <XCircle className="w-4 h-4 text-red-500" />}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Progress */}
      <div className="text-center text-sm text-muted-foreground">
        {matchedPairs.size} / {words.length} pairs matched
      </div>
    </div>
  );
}
