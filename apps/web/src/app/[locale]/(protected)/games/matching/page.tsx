'use client';

import { Link } from '@/i18n/routing';
import { Button, Card, CardContent, CardHeader, CardTitle } from '@english-learning/ui';
import { ArrowLeft, Clock, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useMemo, useState } from 'react';

// Sample matching pairs
const samplePairs = [
  { word: 'Hello', translation: 'Xin chào' },
  { word: 'Thank', translation: 'Cảm ơn' },
  { word: 'Water', translation: 'Nước' },
  { word: 'Book', translation: 'Sách' },
  { word: 'Happy', translation: 'Vui vẻ' },
  { word: 'Friend', translation: 'Bạn bè' },
];

interface CardData {
  id: string;
  content: string;
  type: 'word' | 'translation';
  pairId: number;
  isFlipped: boolean;
  isMatched: boolean;
}

export default function MatchingGamePage() {
  const t = useTranslations('games.matching');
  const [gameState, setGameState] = useState<'intro' | 'playing' | 'result'>('intro');
  const [cards, setCards] = useState<CardData[]>([]);
  const [flippedCards, setFlippedCards] = useState<string[]>([]);
  const [matchedPairs, setMatchedPairs] = useState(0);
  const [moves, setMoves] = useState(0);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [isChecking, setIsChecking] = useState(false);

  // Initialize cards
  const initializeGame = useCallback(() => {
    const gameCards: CardData[] = [];

    samplePairs.forEach((pair, index) => {
      gameCards.push({
        id: `word-${index}`,
        content: pair.word,
        type: 'word',
        pairId: index,
        isFlipped: false,
        isMatched: false,
      });
      gameCards.push({
        id: `trans-${index}`,
        content: pair.translation,
        type: 'translation',
        pairId: index,
        isFlipped: false,
        isMatched: false,
      });
    });

    // Shuffle cards
    for (let i = gameCards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [gameCards[i], gameCards[j]] = [gameCards[j], gameCards[i]];
    }

    setCards(gameCards);
    setFlippedCards([]);
    setMatchedPairs(0);
    setMoves(0);
    setTimeElapsed(0);
  }, []);

  // Timer
  useEffect(() => {
    if (gameState !== 'playing') return;

    const timer = setInterval(() => {
      setTimeElapsed((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [gameState]);

  // Check for matches
  useEffect(() => {
    if (flippedCards.length !== 2) return;

    setIsChecking(true);
    setMoves((prev) => prev + 1);

    const [first, second] = flippedCards;
    const firstCard = cards.find((c) => c.id === first);
    const secondCard = cards.find((c) => c.id === second);

    if (
      firstCard &&
      secondCard &&
      firstCard.pairId === secondCard.pairId &&
      firstCard.type !== secondCard.type
    ) {
      // Match found
      setTimeout(() => {
        setCards((prev) =>
          prev.map((card) =>
            card.id === first || card.id === second ? { ...card, isMatched: true } : card
          )
        );
        setMatchedPairs((prev) => prev + 1);
        setFlippedCards([]);
        setIsChecking(false);
      }, 500);
    } else {
      // No match
      setTimeout(() => {
        setCards((prev) =>
          prev.map((card) =>
            card.id === first || card.id === second ? { ...card, isFlipped: false } : card
          )
        );
        setFlippedCards([]);
        setIsChecking(false);
      }, 1000);
    }
  }, [flippedCards, cards]);

  // Check for win
  useEffect(() => {
    if (matchedPairs === samplePairs.length && gameState === 'playing') {
      setTimeout(() => setGameState('result'), 500);
    }
  }, [matchedPairs, gameState]);

  const handleCardClick = (cardId: string) => {
    if (isChecking) return;

    const card = cards.find((c) => c.id === cardId);
    if (!card || card.isFlipped || card.isMatched) return;
    if (flippedCards.length >= 2) return;

    setCards((prev) => prev.map((c) => (c.id === cardId ? { ...c, isFlipped: true } : c)));
    setFlippedCards((prev) => [...prev, cardId]);
  };

  const startGame = () => {
    initializeGame();
    setGameState('playing');
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const score = useMemo(() => {
    const baseScore = matchedPairs * 20;
    const timeBonus = Math.max(0, 60 - timeElapsed);
    const moveBonus = Math.max(0, 30 - moves) * 2;
    return baseScore + timeBonus + moveBonus;
  }, [matchedPairs, timeElapsed, moves]);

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
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 mx-auto mb-4 flex items-center justify-center">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-2xl">{t('title')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-muted-foreground">{t('instructions')}</p>
            <div className="grid grid-cols-3 gap-4 text-center py-4">
              <div>
                <div className="text-2xl font-bold">{samplePairs.length}</div>
                <div className="text-sm text-muted-foreground">{t('pairs')}</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{samplePairs.length * 2}</div>
                <div className="text-sm text-muted-foreground">{t('cards')}</div>
              </div>
              <div>
                <div className="text-2xl font-bold">+20</div>
                <div className="text-sm text-muted-foreground">{t('perMatch')}</div>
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
                <div className="text-xl font-bold">{formatTime(timeElapsed)}</div>
                <div className="text-sm text-muted-foreground">{t('time')}</div>
              </div>
              <div className="bg-muted/50 rounded-lg p-4">
                <div className="text-xl font-bold">{moves}</div>
                <div className="text-sm text-muted-foreground">{t('moves')}</div>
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
        <div className="flex items-center gap-4 text-sm">
          <span className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            {formatTime(timeElapsed)}
          </span>
          <span>
            {t('moves')}: {moves}
          </span>
          <span className="font-bold">
            {matchedPairs}/{samplePairs.length}
          </span>
        </div>
        <Button variant="ghost" size="icon" onClick={startGame}>
          <RotateCcw className="w-4 h-4" />
        </Button>
      </div>

      {/* Game Grid */}
      <div className="grid grid-cols-3 gap-3">
        {cards.map((card) => (
          <button
            type="button"
            key={card.id}
            onClick={() => handleCardClick(card.id)}
            disabled={card.isMatched || card.isFlipped || isChecking}
            className={`aspect-square rounded-xl text-center font-medium transition-all duration-300 transform ${
              card.isMatched
                ? 'bg-green-100 dark:bg-green-900/30 border-2 border-green-500 scale-95'
                : card.isFlipped
                  ? card.type === 'word'
                    ? 'bg-purple-100 dark:bg-purple-900/30 border-2 border-purple-500'
                    : 'bg-blue-100 dark:bg-blue-900/30 border-2 border-blue-500'
                  : 'bg-card hover:bg-accent border-2 border-border hover:border-primary/50 cursor-pointer'
            }`}
          >
            {card.isFlipped || card.isMatched ? (
              <span
                className={`text-sm ${card.type === 'word' ? 'text-purple-700 dark:text-purple-300' : 'text-blue-700 dark:text-blue-300'}`}
              >
                {card.content}
              </span>
            ) : (
              <span className="text-2xl">?</span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
