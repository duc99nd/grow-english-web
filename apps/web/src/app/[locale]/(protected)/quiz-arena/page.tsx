'use client';

import { useQuizSocket } from '@/hooks/use-quiz-socket';
import { Link } from '@/i18n/routing';
import { useAuthStore } from '@/stores/auth-store';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
} from '@english-learning/ui';
import { History, Loader2, Plus, Timer, Trophy, Users, Zap } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';

interface QuizStats {
  matches: number;
  wins: number;
  topThree: number;
  winRate: number;
}

export default function QuizArenaPage() {
  const t = useTranslations('quizArena');
  const router = useRouter();
  const { user, accessToken } = useAuthStore();
  const { joinRoom, isConnected, isConnecting, socket } = useQuizSocket();
  const [joinCode, setJoinCode] = useState('');
  const [stats, setStats] = useState<QuizStats>({ matches: 0, wins: 0, topThree: 0, winRate: 0 });
  const [isQuickMatching, setIsQuickMatching] = useState(false);
  const [queuePosition, setQueuePosition] = useState(0);

  // Fetch user stats
  useEffect(() => {
    const fetchStats = async () => {
      if (!accessToken) return;
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        const res = await fetch(`${apiUrl}/quiz-arena/stats`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        }
      } catch {
        // Silent fail
      }
    };
    fetchStats();
  }, [accessToken]);

  // Listen for Quick Match events
  useEffect(() => {
    if (!socket) return;

    const handleQueued = (data: { position: number; queueSize: number }) => {
      setQueuePosition(data.position);
    };

    const handleFound = (data: { room: { code: string } }) => {
      setIsQuickMatching(false);
      router.push(`/quiz-arena/room/${data.room.code}`);
    };

    const handleCancelled = () => {
      setIsQuickMatching(false);
      setQueuePosition(0);
    };

    const handleError = () => {
      setIsQuickMatching(false);
      setQueuePosition(0);
    };

    socket.on('quickmatch:queued', handleQueued);
    socket.on('quickmatch:found', handleFound);
    socket.on('quickmatch:cancelled', handleCancelled);
    socket.on('quickmatch:error', handleError);

    return () => {
      socket.off('quickmatch:queued', handleQueued);
      socket.off('quickmatch:found', handleFound);
      socket.off('quickmatch:cancelled', handleCancelled);
      socket.off('quickmatch:error', handleError);
    };
  }, [socket, router]);

  const handleQuickJoin = () => {
    if (joinCode.length === 6) {
      joinRoom({ code: joinCode, nickname: user?.name || 'Player' });
      router.push(`/quiz-arena/room/${joinCode.toUpperCase()}`);
    }
  };

  const handleQuickMatch = useCallback(() => {
    if (!socket || !isConnected) return;

    if (isQuickMatching) {
      // Cancel
      socket.emit('quickmatch:cancel');
      setIsQuickMatching(false);
      setQueuePosition(0);
    } else {
      // Join queue
      socket.emit('quickmatch:join', { nickname: user?.name || 'Player' });
      setIsQuickMatching(true);
    }
  }, [socket, isConnected, isQuickMatching, user?.name]);

  return (
    <div className="container max-w-4xl py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
          {t('title')}
        </h1>
        <p className="text-muted-foreground text-lg">{t('subtitle')}</p>
        {!isConnected && (
          <p className="text-yellow-500 text-sm mt-2">
            {isConnecting ? '🔌 Connecting...' : '⚠️ Not connected to server'}
          </p>
        )}
      </div>

      {/* Quick Match Button */}
      <Card className="mb-8 border-2 border-primary/50 bg-gradient-to-br from-orange-500/10 to-red-500/10">
        <CardContent className="pt-6">
          <Button
            size="lg"
            className="w-full h-16 text-xl font-bold bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
            onClick={handleQuickMatch}
            disabled={!isConnected}
          >
            {isQuickMatching ? (
              <>
                <Loader2 className="h-6 w-6 mr-3 animate-spin" />
                {queuePosition > 0
                  ? `Finding match... (Position: ${queuePosition})`
                  : 'Finding match...'}
              </>
            ) : (
              <>
                <Zap className="h-6 w-6 mr-3" />⚡ Quick Match
              </>
            )}
          </Button>
          {isQuickMatching && (
            <p className="text-center text-muted-foreground text-sm mt-2">Click again to cancel</p>
          )}
        </CardContent>
      </Card>

      {/* Quick Join */}
      <Card className="mb-8 border-dashed border-primary/30">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Zap className="h-5 w-5 text-yellow-500" />
            {t('quickJoin.title')}
          </CardTitle>
          <CardDescription>{t('quickJoin.description')}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              placeholder="ABC123"
              value={joinCode}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setJoinCode(e.target.value.toUpperCase().slice(0, 6))
              }
              className="text-center text-2xl font-mono tracking-widest uppercase"
              maxLength={6}
            />
            <Button onClick={handleQuickJoin} disabled={joinCode.length !== 6 || !isConnected}>
              {t('quickJoin.button')}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {/* Create Room */}
        <Link href="/quiz-arena/create">
          <Card className="h-full cursor-pointer transition-all hover:shadow-lg hover:border-primary/50 hover:-translate-y-1">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white">
                  <Plus className="h-6 w-6" />
                </div>
                <div>
                  <CardTitle className="text-base">{t('createRoom.title')}</CardTitle>
                  <CardDescription className="text-xs">
                    {t('createRoom.description')}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
          </Card>
        </Link>

        {/* Browse Rooms */}
        <Link href="/quiz-arena/browse">
          <Card className="h-full cursor-pointer transition-all hover:shadow-lg hover:border-primary/50 hover:-translate-y-1">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 text-white">
                  <Users className="h-6 w-6" />
                </div>
                <div>
                  <CardTitle className="text-base">{t('browseRooms.title')}</CardTitle>
                  <CardDescription className="text-xs">
                    {t('browseRooms.description')}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
          </Card>
        </Link>

        {/* Match History */}
        <Link href="/quiz-arena/history">
          <Card className="h-full cursor-pointer transition-all hover:shadow-lg hover:border-primary/50 hover:-translate-y-1">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white">
                  <History className="h-6 w-6" />
                </div>
                <div>
                  <CardTitle className="text-base">Match History</CardTitle>
                  <CardDescription className="text-xs">View past games</CardDescription>
                </div>
              </div>
            </CardHeader>
          </Card>
        </Link>
      </div>

      {/* Stats Preview */}
      <Card className="bg-gradient-to-br from-amber-500/10 to-orange-500/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-amber-500" />
            {t('stats.title')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-3xl font-bold text-primary">{stats.matches}</div>
              <div className="text-sm text-muted-foreground">{t('stats.matches')}</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-green-500">{stats.winRate}%</div>
              <div className="text-sm text-muted-foreground">{t('stats.winRate')}</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-amber-500">{stats.topThree}</div>
              <div className="text-sm text-muted-foreground">{t('stats.topRanks')}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* How to Play */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Timer className="h-5 w-5 text-purple-500" />
            {t('howToPlay.title')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="list-decimal list-inside space-y-2 text-muted-foreground">
            <li>{t('howToPlay.step1')}</li>
            <li>{t('howToPlay.step2')}</li>
            <li>{t('howToPlay.step3')}</li>
            <li>{t('howToPlay.step4')}</li>
            <li>{t('howToPlay.step5')}</li>
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}
