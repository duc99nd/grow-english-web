'use client';

import { useLeaderboard, useUserRank } from '@/hooks/use-games';
import { Skeleton } from '@english-learning/ui';
import { Crown, Medal, Trophy, User } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';

type Period = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'ALL_TIME';

function getRankIcon(rank: number) {
  switch (rank) {
    case 1:
      return <Crown className="w-5 h-5 text-yellow-500" />;
    case 2:
      return <Medal className="w-5 h-5 text-slate-400" />;
    case 3:
      return <Medal className="w-5 h-5 text-amber-600" />;
    default:
      return <span className="w-5 text-center font-bold text-muted-foreground">{rank}</span>;
  }
}

function getRankStyle(rank: number) {
  switch (rank) {
    case 1:
      return 'bg-gradient-to-r from-yellow-50 to-amber-50 border-yellow-200 dark:from-yellow-950/30 dark:to-amber-950/30 dark:border-yellow-800';
    case 2:
      return 'bg-gradient-to-r from-slate-50 to-gray-50 border-slate-200 dark:from-slate-950/30 dark:to-gray-950/30 dark:border-slate-700';
    case 3:
      return 'bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200 dark:from-amber-950/30 dark:to-orange-950/30 dark:border-amber-800';
    default:
      return 'bg-white border-slate-200 dark:bg-slate-900 dark:border-slate-700';
  }
}

export default function LeaderboardPage() {
  const t = useTranslations('leaderboard');
  const searchParams = useSearchParams();
  const period = (searchParams.get('period') as Period) || 'WEEKLY';

  const { data: leaderboard, isLoading } = useLeaderboard(period);
  const { data: userRankData } = useUserRank(period);

  const periods: Period[] = ['DAILY', 'WEEKLY', 'MONTHLY', 'ALL_TIME'];

  return (
    <div className="container max-w-2xl mx-auto py-8 px-4">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 text-primary mb-4">
          <Trophy className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-bold mb-2">{t('title')}</h1>
        <p className="text-muted-foreground">{t('description')}</p>
      </div>

      {/* Period tabs */}
      <div className="flex justify-center gap-2 mb-6">
        {periods.map((p) => (
          <a
            key={p}
            href={`?period=${p}`}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              period === p
                ? 'bg-primary text-primary-foreground'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            {t(`periods.${p}`)}
          </a>
        ))}
      </div>

      {/* Your rank card */}
      {userRankData?.rank && (
        <div className="mb-6 p-4 rounded-xl bg-primary/5 border-2 border-primary/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{t('yourRank')}</p>
                <p className="text-2xl font-bold text-primary">#{userRankData.rank}</p>
              </div>
            </div>
            {userRankData.entry && (
              <div className="text-right">
                <p className="text-xl font-bold">
                  {userRankData.entry.decayedScore.toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground">{t('points')}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Loading state */}
      {isLoading && (
        <div className="space-y-2">
          {['lb-sk-1', 'lb-sk-2', 'lb-sk-3', 'lb-sk-4', 'lb-sk-5'].map((id) => (
            <Skeleton key={id} className="h-20 w-full rounded-xl" />
          ))}
        </div>
      )}

      {/* Leaderboard list */}
      {!isLoading && leaderboard && leaderboard.length > 0 && (
        <div className="space-y-2">
          {leaderboard.map((entry) => (
            <div
              key={entry.userId}
              className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-transform hover:scale-[1.01] ${getRankStyle(entry.rank)}`}
            >
              {/* Rank */}
              <div className="flex items-center justify-center w-8">{getRankIcon(entry.rank)}</div>

              {/* User info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    {entry.user.image ? (
                      <img
                        src={entry.user.image}
                        alt=""
                        className="w-10 h-10 rounded-full object-cover"
                      />
                    ) : (
                      <User className="w-5 h-5 text-primary" />
                    )}
                  </div>
                  <div>
                    <p className="font-semibold truncate">{entry.user.name || t('anonymous')}</p>
                    <p className="text-xs text-muted-foreground">
                      {entry.gamesPlayed} {t('games')}
                    </p>
                  </div>
                </div>
              </div>

              {/* Score */}
              <div className="text-right">
                <p className="text-xl font-bold text-primary">
                  {entry.decayedScore.toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground">{t('points')}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {!isLoading && (!leaderboard || leaderboard.length === 0) && (
        <div className="text-center py-12 text-muted-foreground">
          <Trophy className="w-12 h-12 mx-auto mb-4 opacity-20" />
          <p>{t('noPlayers')}</p>
        </div>
      )}
    </div>
  );
}
