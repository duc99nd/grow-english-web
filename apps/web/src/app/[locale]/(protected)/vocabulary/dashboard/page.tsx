'use client';

import { useRouter } from '@/i18n/routing';
import { useAuthStore, useHydration } from '@/stores/auth-store';
import { Card, Progress } from '@english-learning/ui';
import { motion } from 'framer-motion';
import { Brain, Calendar, Flame, Star, Target, TrendingUp, Zap } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

interface DashboardStats {
  totalWords: number;
  masteredWords: number;
  currentStreak: number;
  longestStreak: number;
  weeklyGoal: number;
  weeklyProgress: number;
}

export default function VocabularyDashboardPage() {
  const _t = useTranslations('vocabulary');
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const hydrated = useHydration();

  useEffect(() => {
    if (hydrated && !isAuthenticated) {
      router.replace('/login?redirect=/vocabulary/dashboard');
    }
  }, [hydrated, isAuthenticated, router]);

  // Mock data - would come from API
  const [stats] = useState<DashboardStats>({
    totalWords: 250,
    masteredWords: 87,
    currentStreak: 7,
    longestStreak: 14,
    weeklyGoal: 50,
    weeklyProgress: 32,
  });

  const achievements = [
    { id: 1, title: '7-Day Streak', icon: '🔥', unlocked: true, date: '2024-01-10' },
    { id: 2, title: '50 Words Mastered', icon: '⭐', unlocked: true, date: '2024-01-08' },
    { id: 3, title: '100 Words Mastered', icon: '🏆', unlocked: false },
    { id: 4, title: '30-Day Streak', icon: '💎', unlocked: false },
  ];

  const weeklyActivity = [
    { day: 'Mon', words: 5 },
    { day: 'Tue', words: 8 },
    { day: 'Wed', words: 6 },
    { day: 'Thu', words: 7 },
    { day: 'Fri', words: 6 },
    { day: 'Sat', words: 0 },
    { day: 'Sun', words: 0 },
  ];

  if (!hydrated || !isAuthenticated) {
    return null;
  }

  return (
    <div className="container py-8 md:py-12">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Your Progress Dashboard</h1>
        <p className="text-muted-foreground">Track your vocabulary learning journey</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-950 rounded-lg">
              <Brain className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Words</p>
              <p className="text-2xl font-bold">{stats.totalWords}</p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 dark:bg-green-950 rounded-lg">
              <Star className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Mastered</p>
              <p className="text-2xl font-bold">{stats.masteredWords}</p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-100 dark:bg-orange-950 rounded-lg">
              <Flame className="h-5 w-5 text-orange-600 dark:text-orange-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Streak</p>
              <p className="text-2xl font-bold">{stats.currentStreak} days</p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 dark:bg-purple-950 rounded-lg">
              <Target className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Best Streak</p>
              <p className="text-2xl font-bold">{stats.longestStreak} days</p>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Weekly Goal */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-lg">Weekly Goal</h3>
            <Zap className="h-5 w-5 text-amber-500" />
          </div>
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">
                {stats.weeklyProgress} / {stats.weeklyGoal} words
              </span>
              <span className="font-medium">
                {Math.round((stats.weeklyProgress / stats.weeklyGoal) * 100)}%
              </span>
            </div>
            <Progress value={(stats.weeklyProgress / stats.weeklyGoal) * 100} className="h-3" />
          </div>
        </Card>

        {/* Weekly Activity */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-lg">Weekly Activity</h3>
            <TrendingUp className="h-5 w-5 text-green-500" />
          </div>
          <div className="flex items-end justify-between gap-2 h-32">
            {weeklyActivity.map((day) => (
              <div key={day.day} className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full bg-muted rounded-t-lg relative" style={{ height: '100px' }}>
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${(day.words / 10) * 100}%` }}
                    className="absolute bottom-0 w-full bg-primary rounded-t-lg"
                  />
                </div>
                <span className="text-xs text-muted-foreground">{day.day}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Achievements */}
        <Card className="p-6 md:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-lg">Achievements</h3>
            <Calendar className="h-5 w-5 text-blue-500" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {achievements.map((achievement) => (
              <div
                key={achievement.id}
                className={`p-4 rounded-xl border-2 text-center transition-all ${
                  achievement.unlocked
                    ? 'border-primary bg-primary/5'
                    : 'border-dashed border-muted-foreground/20 opacity-50'
                }`}
              >
                <div className="text-4xl mb-2">{achievement.icon}</div>
                <p className="font-medium text-sm mb-1">{achievement.title}</p>
                {achievement.unlocked && achievement.date && (
                  <p className="text-xs text-muted-foreground">{achievement.date}</p>
                )}
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
