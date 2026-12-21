'use client';

import { Link } from '@/i18n/routing';
import { useAuthStore } from '@/stores/auth-store';
import { Badge, Button, Progress } from '@english-learning/ui';
import { BookOpen, CheckCircle2, Clock, Flame, Play, Target } from 'lucide-react';
import { useTranslations } from 'next-intl';

export default function UserDashboard() {
  const _t = useTranslations();
  const { user } = useAuthStore();

  // These should ideally come from an API
  const streak = 0;
  const points = 0;
  const lessonsCompleted = 0;
  const practiceHours = 0;
  const weeklyTotal = 0;
  const todayMinutes = { minutes: 0 };

  // Weekly progress placeholder
  const weeklyProgress = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => ({
    day,
    minutes: 0,
  }));

  return (
    <div className="container py-6 md:py-8">
      <div className="space-y-6">
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">
              Welcome back, {user?.name?.split(' ')[0] || 'Learner'}! 👋
            </h1>
            <p className="text-muted-foreground">Ready to continue your learning journey?</p>
          </div>
          <Link href="/courses">
            <Button variant="hero" className="gap-2">
              <Play className="h-4 w-4" />
              Continue Learning
            </Button>
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-card rounded-xl border p-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-warning/10 flex items-center justify-center">
                <Flame className="h-5 w-5 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold">{streak}</p>
                <p className="text-xs text-muted-foreground">Day Streak</p>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-xl border p-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Target className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{points}</p>
                <p className="text-xs text-muted-foreground">Total Points</p>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-xl border p-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center">
                <CheckCircle2 className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">{lessonsCompleted}</p>
                <p className="text-xs text-muted-foreground">Lessons Done</p>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-xl border p-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-info/10 flex items-center justify-center">
                <Clock className="h-5 w-5 text-info" />
              </div>
              <div>
                <p className="text-2xl font-bold">{practiceHours}h</p>
                <p className="text-xs text-muted-foreground">Practice Time</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Continue Learning */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Continue Learning</h2>
              <Link href="/courses" className="text-sm text-primary hover:underline">
                View all courses
              </Link>
            </div>

            <div className="space-y-4">
              <div className="bg-card rounded-xl border p-8 text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <BookOpen className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-medium text-lg mb-2">No courses started yet</h3>
                <p className="text-muted-foreground mb-6">Browse our catalog to start learning!</p>
                <Link href="/courses">
                  <Button variant="outline">Browse Courses</Button>
                </Link>
              </div>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* Weekly Activity */}
            <div className="bg-card rounded-xl border p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold">This Week</h3>
                <Badge variant="secondary">{weeklyTotal} mins</Badge>
              </div>
              <div className="flex items-end justify-between gap-1 h-24">
                {weeklyProgress.map((day, i) => {
                  const isToday = i === (new Date().getDay() || 7) - 1;
                  return (
                    <div key={day.day} className="flex-1 flex flex-col items-center gap-1">
                      <div
                        className={`w-full rounded-t transition-all ${isToday ? 'bg-primary' : 'bg-muted'}`}
                        style={{ height: '10%' }}
                      />
                      <span
                        className={`text-xs ${isToday ? 'text-primary font-medium' : 'text-muted-foreground'}`}
                      >
                        {day.day}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Daily Goal */}
            <div className="bg-gradient-to-br from-primary to-info rounded-xl p-4 text-primary-foreground">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold">Daily Goal</h3>
                <Target className="h-4 w-4" />
              </div>
              <div className="text-3xl font-bold mb-1">{todayMinutes.minutes}/30 mins</div>
              <Progress value={(todayMinutes.minutes / 30) * 100} className="h-2 bg-white/20" />
              <p className="text-sm mt-2 opacity-80">Start learning to reach your goal!</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
