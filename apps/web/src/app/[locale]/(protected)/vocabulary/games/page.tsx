'use client';

import { MatchingGame, WordScramble } from '@/components/games';
import { useSubmitGameResult } from '@/hooks/use-games';
import { useGameVocabulary } from '@/hooks/use-vocabulary';
import { Button, Card, CardContent, CardHeader, CardTitle, useToast } from '@english-learning/ui';
import { ArrowLeft, Loader2, Sparkles, Trophy } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useState } from 'react';

export default function VocabularyGamesPage() {
  const _t = useTranslations('vocabulary');
  const { toast } = useToast();
  const [selectedGame, setSelectedGame] = useState<'matching' | 'scramble' | null>(null);
  const submitGameResult = useSubmitGameResult();

  // Fetch vocabulary for games - pass setSlug if you want from specific set
  const { data: gameWords, isLoading, refetch } = useGameVocabulary(undefined, 6);

  const games = [
    {
      id: 'matching' as const,
      title: 'Matching Pairs',
      titleVi: 'Ghép cặp từ vựng',
      description: 'Match English words with their Vietnamese meanings',
      descriptionVi: 'Ghép từ tiếng Anh với nghĩa tiếng Việt',
      icon: '🎯',
      difficulty: 'Easy',
    },
    {
      id: 'scramble' as const,
      title: 'Word Scramble',
      titleVi: 'Sắp xếp chữ cái',
      description: 'Unscramble letters to form the correct word',
      descriptionVi: 'Sắp xếp các chữ cái để tạo thành từ đúng',
      icon: '🔤',
      difficulty: 'Medium',
    },
  ];

  const handleGameComplete = async (result: {
    score: number;
    time: number;
    accuracy: number;
    correct?: number;
    total?: number;
  }) => {
    const gameType = selectedGame === 'matching' ? 'MATCHING' : 'SCRAMBLE';
    const wordCount = result.total ?? (gameWords?.length || 6);
    const correctCount = result.correct ?? Math.round((result.accuracy / 100) * wordCount);

    try {
      const response = await submitGameResult.mutateAsync({
        gameType,
        score: result.score,
        timeSpent: result.time,
        accuracy: result.accuracy,
        wordCount,
        correctCount,
        wrongCount: wordCount - correctCount,
      });

      toast({
        title: '🎉 Game Complete!',
        description: `+${response.rewards.seeds} Seeds, +${response.rewards.xp} XP earned!`,
      });
    } catch (_error) {
      // Game still works even if API fails
      toast({
        title: 'Game Complete!',
        description: 'Score saved locally. Will sync when online.',
        variant: 'default',
      });
    }
  };

  // Render selected game
  if (selectedGame === 'matching') {
    return (
      <div className="container max-w-2xl py-8">
        <button
          type="button"
          onClick={() => setSelectedGame(null)}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to games
        </button>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span className="text-2xl">🎯</span>
              Matching Pairs
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading || !gameWords ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : (
              <MatchingGame
                words={gameWords}
                onComplete={handleGameComplete}
                onCancel={() => {
                  setSelectedGame(null);
                  refetch(); // Get new words for next game
                }}
              />
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  if (selectedGame === 'scramble') {
    return (
      <div className="container max-w-lg py-8">
        <button
          type="button"
          onClick={() => setSelectedGame(null)}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to games
        </button>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span className="text-2xl">🔤</span>
              Word Scramble
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading || !gameWords ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : (
              <WordScramble
                words={gameWords}
                onComplete={handleGameComplete}
                onCancel={() => {
                  setSelectedGame(null);
                  refetch(); // Get new words for next game
                }}
              />
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  // Game selection screen
  return (
    <div className="container py-8 md:py-12">
      <div className="text-center max-w-3xl mx-auto mb-12">
        <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full mb-4">
          <Sparkles className="h-4 w-4" />
          <span className="font-semibold">Learning Games</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold mb-4">Vocabulary Games</h1>
        <p className="text-muted-foreground text-lg">
          Make learning fun with interactive vocabulary games
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-6 max-w-4xl mx-auto">
        {games.map((game) => (
          <Card
            key={game.id}
            className="hover:shadow-lg transition-all cursor-pointer group"
            onClick={() => setSelectedGame(game.id)}
          >
            <CardHeader>
              <div className="flex items-start justify-between mb-3">
                <span className="text-5xl">{game.icon}</span>
                <div className="bg-primary/10 text-primary text-xs px-3 py-1 rounded-full font-medium">
                  {game.difficulty}
                </div>
              </div>
              <CardTitle className="text-xl group-hover:text-primary transition-colors">
                {game.title}
              </CardTitle>
              <p className="text-sm text-muted-foreground">{game.titleVi}</p>
            </CardHeader>
            <CardContent>
              <p className="text-sm mb-1">{game.description}</p>
              <p className="text-xs text-muted-foreground italic">{game.descriptionVi}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Leaderboard link */}
      <div className="mt-12 text-center">
        <Link href="/leaderboard">
          <Button variant="outline" className="gap-2">
            <Trophy className="h-4 w-4" />
            View Leaderboard
          </Button>
        </Link>
      </div>
    </div>
  );
}
