'use client';

import { useQuizSocket } from '@/hooks/use-quiz-socket';
import { Link } from '@/i18n/routing';
import { useAuthStore } from '@/stores/auth-store';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Progress,
  cn,
} from '@english-learning/ui';
import { ArrowLeft, Check, Copy, Crown, Play, Trophy, Users, Zap } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';

export default function RoomPage() {
  const t = useTranslations('quizArena.room');
  const params = useParams();
  const router = useRouter();
  const { user } = useAuthStore();
  const roomCode = params.roomId as string;

  const {
    room,
    currentQuestion,
    countdown,
    gameResults,
    selectedAnswer,
    hasAnswered,
    timeRemaining,
    isConnected,
    joinRoom,
    leaveRoom,
    toggleReady,
    startGame,
    submitAnswer,
  } = useQuizSocket();

  const [copied, setCopied] = useState(false);

  // Join room if not already in it
  useEffect(() => {
    if (isConnected && !room && roomCode && user) {
      joinRoom({
        code: roomCode,
        nickname: user.name || 'Player',
        avatar: user.image || undefined,
      });
    }
  }, [isConnected, room, roomCode, user, joinRoom]);

  // Copy room code
  const copyCode = useCallback(() => {
    navigator.clipboard.writeText(room?.code || roomCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [room?.code, roomCode]);

  // Handle answer selection
  const handleAnswer = useCallback(
    (index: number) => {
      if (!hasAnswered && currentQuestion) {
        const responseTime = (currentQuestion.timeLimit - timeRemaining) * 1000;
        submitAnswer(index, responseTime);
      }
    },
    [hasAnswered, currentQuestion, timeRemaining, submitAnswer]
  );

  // Check if current user is host
  const isHost = room?.hostId === user?.id;
  const myParticipant = room?.participants.find((p) => p.userId === user?.id);
  const allReady =
    room?.participants.every((p) => p.isReady) && (room?.participants.length ?? 0) >= 2;

  // Render different views based on game state
  if (gameResults) {
    return <GameResults results={gameResults} onPlayAgain={() => router.push('/quiz-arena')} />;
  }

  if (currentQuestion) {
    return (
      <QuestionView
        question={currentQuestion}
        selectedAnswer={selectedAnswer}
        hasAnswered={hasAnswered}
        timeRemaining={timeRemaining}
        onAnswer={handleAnswer}
      />
    );
  }

  if (countdown !== null) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm z-50">
        <div className="text-center">
          <div className="text-9xl font-bold text-primary animate-pulse">{countdown}</div>
          <p className="text-2xl text-muted-foreground mt-4">
            {t('starting', { fallback: 'Get Ready!' })}
          </p>
        </div>
      </div>
    );
  }

  // Lobby view
  return (
    <div className="container max-w-3xl py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link href="/quiz-arena">
            <Button variant="ghost" size="icon" onClick={leaveRoom}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">
              {room?.name || t('loading', { fallback: 'Loading...' })}
            </h1>
            <p className="text-muted-foreground flex items-center gap-2">
              <Users className="h-4 w-4" />
              {room?.participants.length || 0} / {room?.maxPlayers || 8}{' '}
              {t('players', { fallback: 'players' })}
            </p>
          </div>
        </div>

        {/* Room Code */}
        <Button variant="outline" className="font-mono text-lg tracking-widest" onClick={copyCode}>
          {copied ? (
            <>
              <Check className="mr-2 h-4 w-4 text-green-500" />
              {t('copied', { fallback: 'Copied!' })}
            </>
          ) : (
            <>
              <Copy className="mr-2 h-4 w-4" />
              {room?.code || roomCode}
            </>
          )}
        </Button>
      </div>

      {/* Game Settings */}
      <Card className="mb-6">
        <CardContent className="flex justify-around py-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{room?.questionCount || 10}</div>
            <div className="text-sm text-muted-foreground">
              {t('questions', { fallback: 'Questions' })}
            </div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{room?.timePerQuestion || 15}s</div>
            <div className="text-sm text-muted-foreground">
              {t('perQuestion', { fallback: 'Per Question' })}
            </div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-primary capitalize">
              {room?.category || 'All'}
            </div>
            <div className="text-sm text-muted-foreground">
              {t('category', { fallback: 'Category' })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Players */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            {t('players.title', { fallback: 'Players' })}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            {room?.participants.map((participant) => (
              <div
                key={participant.id}
                className={cn(
                  'flex items-center gap-3 p-3 rounded-lg border',
                  participant.isReady ? 'bg-green-500/10 border-green-500/30' : 'bg-muted/50'
                )}
              >
                <Avatar>
                  <AvatarImage src={participant.avatar || undefined} />
                  <AvatarFallback>{participant.nickname.slice(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium truncate">{participant.nickname}</span>
                    {participant.isHost && <Crown className="h-4 w-4 text-yellow-500" />}
                  </div>
                  {participant.isReady && (
                    <Badge variant="secondary" className="text-xs">
                      <Check className="mr-1 h-3 w-3" /> Ready
                    </Badge>
                  )}
                </div>
              </div>
            ))}

            {/* Empty slots */}
            {Array.from(
              { length: (room?.maxPlayers || 8) - (room?.participants.length || 0) },
              (_, i) => `empty-slot-${i + 1}`
            ).map((slotKey) => (
              <div
                key={slotKey}
                className="flex items-center gap-3 p-3 rounded-lg border border-dashed opacity-50"
              >
                <div className="w-10 h-10 rounded-full bg-muted" />
                <span className="text-muted-foreground">
                  {t('waitingForPlayer', { fallback: 'Waiting...' })}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex gap-3">
        {isHost ? (
          <Button
            onClick={startGame}
            disabled={!allReady}
            className="flex-1 h-14 text-lg"
            size="lg"
          >
            <Play className="mr-2 h-5 w-5" />
            {allReady
              ? t('startGame', { fallback: 'Start Game' })
              : t('waitingForReady', { fallback: 'Waiting for players to ready up...' })}
          </Button>
        ) : (
          <Button
            onClick={toggleReady}
            variant={myParticipant?.isReady ? 'secondary' : 'default'}
            className="flex-1 h-14 text-lg"
            size="lg"
          >
            {myParticipant?.isReady ? (
              <>
                <Check className="mr-2 h-5 w-5" />
                {t('ready', { fallback: 'Ready!' })}
              </>
            ) : (
              <>
                <Zap className="mr-2 h-5 w-5" />
                {t('readyUp', { fallback: 'Ready Up' })}
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}

// Question View Component
function QuestionView({
  question,
  selectedAnswer,
  hasAnswered,
  timeRemaining,
  onAnswer,
}: {
  question: {
    questionText: string;
    options: string[];
    timeLimit: number;
    index: number;
    total: number;
  };
  selectedAnswer: number | null;
  hasAnswered: boolean;
  timeRemaining: number;
  onAnswer: (index: number) => void;
}) {
  const progressPercent = (timeRemaining / question.timeLimit) * 100;

  return (
    <div className="min-h-screen flex flex-col p-4">
      {/* Timer */}
      <div className="mb-4">
        <div className="flex justify-between text-sm text-muted-foreground mb-1">
          <span>
            Question {question.index + 1} / {question.total}
          </span>
          <span>{timeRemaining}s</span>
        </div>
        <Progress
          value={progressPercent}
          className={cn(timeRemaining <= 5 ? 'bg-destructive/20' : '')}
        />
      </div>

      {/* Question */}
      <Card className="flex-1 flex items-center justify-center mb-4">
        <CardContent className="text-center py-12">
          <h2 className="text-2xl md:text-3xl font-bold">{question.questionText}</h2>
        </CardContent>
      </Card>

      {/* Options */}
      <div className="grid grid-cols-2 gap-3">
        {question.options.map((option, index) => (
          <Button
            key={option}
            variant={selectedAnswer === index ? 'default' : 'outline'}
            className={cn(
              'h-20 text-lg font-medium transition-all',
              hasAnswered && 'pointer-events-none',
              selectedAnswer === index && 'ring-2 ring-primary'
            )}
            onClick={() => onAnswer(index)}
            disabled={hasAnswered}
          >
            {option}
          </Button>
        ))}
      </div>
    </div>
  );
}

// Game Results Component
function GameResults({
  results,
  onPlayAgain,
}: {
  results: {
    rankings: { nickname: string; score: number; rank: number; avatar?: string | null }[];
    rewards: { xpEarned: number; seedsEarned: number; rank: number };
  };
  onPlayAgain: () => void;
}) {
  const t = useTranslations('quizArena.results');

  return (
    <div className="container max-w-2xl py-8">
      <div className="text-center mb-8">
        <Trophy className="h-16 w-16 mx-auto text-yellow-500 mb-4" />
        <h1 className="text-3xl font-bold">{t('title', { fallback: 'Game Over!' })}</h1>
        <p className="text-xl text-muted-foreground">
          {t('yourRank', { fallback: 'You placed' })} #{results.rewards.rank}
        </p>
      </div>

      {/* Rewards */}
      <Card className="mb-6 bg-gradient-to-br from-amber-500/10 to-orange-500/10">
        <CardContent className="flex justify-around py-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-primary">+{results.rewards.xpEarned}</div>
            <div className="text-sm text-muted-foreground">XP</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-500">+{results.rewards.seedsEarned}</div>
            <div className="text-sm text-muted-foreground">🌱 Seeds</div>
          </div>
        </CardContent>
      </Card>

      {/* Leaderboard */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>{t('leaderboard', { fallback: 'Final Standings' })}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {results.rankings.map(
            (player: { nickname: string; score: number; rank: number; avatar?: string | null }) => (
              <div key={player.rank} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <div
                  className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center font-bold',
                    player.rank === 1 && 'bg-yellow-500 text-yellow-950',
                    player.rank === 2 && 'bg-gray-300 text-gray-700',
                    player.rank === 3 && 'bg-amber-600 text-amber-100',
                    player.rank > 3 && 'bg-muted text-muted-foreground'
                  )}
                >
                  {player.rank}
                </div>
                <Avatar className="h-8 w-8">
                  <AvatarImage src={player.avatar || undefined} />
                  <AvatarFallback>{player.nickname.slice(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <span className="flex-1 font-medium">{player.nickname}</span>
                <span className="font-bold">{player.score} pts</span>
              </div>
            )
          )}
        </CardContent>
      </Card>

      <Button onClick={onPlayAgain} className="w-full h-14 text-lg" size="lg">
        {t('playAgain', { fallback: 'Play Again' })}
      </Button>
    </div>
  );
}
