'use client';

import { Button, Card, Progress } from '@english-learning/ui';
import { Flame, Shield, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';

interface StreakInfo {
  currentStreak: number;
  longestStreak: number;
  todayXP: number;
  streakFreezes: number;
  hasPracticedToday: boolean;
}

interface StreakWidgetProps {
  accessToken: string;
}

const DAILY_XP_GOAL = 50;

export function StreakWidget({ accessToken }: StreakWidgetProps) {
  const [streakInfo, setStreakInfo] = useState<StreakInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [freezing, setFreezing] = useState(false);

  const fetchStreakInfo = useCallback(async () => {
    if (!accessToken) return;

    try {
      const response = await fetch('/api/users/streak', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (response.ok) {
        const data = await response.json();
        setStreakInfo(data);
      }
    } catch (error) {
      console.error('Error fetching streak info:', error);
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    fetchStreakInfo();
  }, [fetchStreakInfo]);

  const handleUseStreakFreeze = async () => {
    if (!accessToken || !streakInfo) return;

    setFreezing(true);
    try {
      const response = await fetch('/api/users/streak/freeze', {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (response.ok) {
        toast.success('Streak freeze used!', {
          description: 'Your streak is now protected for 1 day.',
        });
        await fetchStreakInfo();
      } else {
        const error = await response.json();
        toast.error('Failed to use streak freeze', {
          description: error.message || 'You may not have any freezes available.',
        });
      }
    } catch (error) {
      console.error('Error using streak freeze:', error);
      toast.error('Something went wrong');
    } finally {
      setFreezing(false);
    }
  };

  if (loading || !streakInfo) {
    return (
      <Card className="p-4 animate-pulse">
        <div className="h-24 bg-muted rounded" />
      </Card>
    );
  }

  const progressPercent = Math.min((streakInfo.todayXP / DAILY_XP_GOAL) * 100, 100);
  const isGoalReached = streakInfo.hasPracticedToday;

  return (
    <Card className="p-6 bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-950/20 dark:to-red-950/20 border-orange-200 dark:border-orange-800">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div
            className={`p-3 rounded-full ${
              isGoalReached
                ? 'bg-orange-500 text-white animate-pulse'
                : 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400'
            }`}
          >
            <Flame className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-bold text-2xl text-orange-600 dark:text-orange-400">
              {streakInfo.currentStreak} Day Streak 🔥
            </h3>
            <p className="text-sm text-muted-foreground">
              Longest: {streakInfo.longestStreak} days
            </p>
          </div>
        </div>

        {streakInfo.streakFreezes > 0 && (
          <Button
            variant="outline"
            size="sm"
            className="gap-2 bg-blue-50 hover:bg-blue-100 border-blue-200 text-blue-700 dark:bg-blue-950/30 dark:hover:bg-blue-950/50 dark:border-blue-800 dark:text-blue-300"
            onClick={handleUseStreakFreeze}
            disabled={freezing}
          >
            <Shield className="h-4 w-4" />
            {streakInfo.streakFreezes}
          </Button>
        )}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium flex items-center gap-1">
            <Sparkles className="h-4 w-4 text-yellow-500" />
            Today&apos;s Progress
          </span>
          <span className={`font-bold ${isGoalReached ? 'text-green-600' : ''}`}>
            {streakInfo.todayXP} / {DAILY_XP_GOAL} XP
          </span>
        </div>
        <Progress value={progressPercent} className="h-2" />
        {!isGoalReached && (
          <p className="text-xs text-muted-foreground">
            {DAILY_XP_GOAL - streakInfo.todayXP} XP left to maintain your streak
          </p>
        )}
        {isGoalReached && (
          <p className="text-xs text-green-600 dark:text-green-400 font-medium">
            ✨ Goal reached! Great job!
          </p>
        )}
      </div>
    </Card>
  );
}
