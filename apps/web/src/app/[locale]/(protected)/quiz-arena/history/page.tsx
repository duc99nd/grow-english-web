'use client';

import { Link } from '@/i18n/routing';
import { useAuthStore } from '@/stores/auth-store';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Skeleton,
  cn,
} from '@english-learning/ui';
import { ArrowLeft, Medal, Trophy } from 'lucide-react';
import { useEffect, useState } from 'react';

interface Match {
  id: string;
  roomId: string;
  score: number;
  rank: number;
  correct: number;
  total: number;
  xpEarned: number;
  seedsEarned: number;
  playedAt: string;
}

interface MatchHistoryData {
  matches: Match[];
  total: number;
}

export default function MatchHistoryPage() {
  const { accessToken } = useAuthStore();
  const [data, setData] = useState<MatchHistoryData>({ matches: [], total: 0 });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      if (!accessToken) {
        setIsLoading(false);
        return;
      }

      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        const res = await fetch(`${apiUrl}/quiz-arena/history?limit=20`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (res.ok) {
          const result = await res.json();
          setData(result);
        }
      } catch {
        // Silent fail
      } finally {
        setIsLoading(false);
      }
    };

    fetchHistory();
  }, [accessToken]);

  const getRankBadge = (rank: number) => {
    if (rank === 1) {
      return (
        <Badge className="bg-gradient-to-r from-yellow-400 to-amber-500 text-black">
          <Trophy className="h-3 w-3 mr-1" /> 1st
        </Badge>
      );
    }
    if (rank === 2) {
      return (
        <Badge className="bg-gradient-to-r from-gray-300 to-gray-400 text-black">
          <Medal className="h-3 w-3 mr-1" /> 2nd
        </Badge>
      );
    }
    if (rank === 3) {
      return (
        <Badge className="bg-gradient-to-r from-amber-600 to-amber-700 text-white">
          <Medal className="h-3 w-3 mr-1" /> 3rd
        </Badge>
      );
    }
    return <Badge variant="outline">#{rank}</Badge>;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="container max-w-4xl py-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Link href="/quiz-arena">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Match History</h1>
          <p className="text-muted-foreground">Your past quiz battles</p>
        </div>
      </div>

      {/* Match List */}
      {isLoading ? (
        <div className="space-y-4">
          {['sk-1', 'sk-2', 'sk-3', 'sk-4', 'sk-5'].map((skId) => (
            <Card key={skId}>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <Skeleton className="h-5 w-24" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                  <Skeleton className="h-8 w-16" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : data.matches.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <Trophy className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">No matches yet</h3>
            <p className="text-muted-foreground mb-6">
              Play your first game to see your history here!
            </p>
            <Link href="/quiz-arena">
              <Button>Play Now</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {data.matches.map((match) => (
            <Card
              key={match.id}
              className={cn(
                'transition-colors',
                match.rank === 1 && 'border-yellow-500/50 bg-yellow-500/5',
                match.rank === 2 && 'border-gray-400/50',
                match.rank === 3 && 'border-amber-600/50'
              )}
            >
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg flex items-center gap-2">
                      {getRankBadge(match.rank)}
                      <span className="font-mono text-muted-foreground text-sm">
                        {match.correct}/{match.total} correct
                      </span>
                    </CardTitle>
                    <CardDescription>{formatDate(match.playedAt)}</CardDescription>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold">{match.score}</div>
                    <div className="text-xs text-muted-foreground">points</div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4 text-sm">
                  {match.xpEarned > 0 && (
                    <span className="text-purple-500">+{match.xpEarned} XP</span>
                  )}
                  {match.seedsEarned > 0 && (
                    <span className="text-green-500">+{match.seedsEarned} 🌱</span>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Load More */}
      {data.total > data.matches.length && (
        <div className="text-center mt-6">
          <Button variant="outline">Load More</Button>
        </div>
      )}
    </div>
  );
}
