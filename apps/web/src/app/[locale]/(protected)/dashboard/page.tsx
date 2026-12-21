'use client';

import { ActivityHeatmap } from '@/components/streak/activity-heatmap';
import { StreakWidget } from '@/components/streak/streak-widget';
import { Link } from '@/i18n/routing';
import { useAuthStore } from '@/stores/auth-store';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Progress,
  Skeleton,
} from '@english-learning/ui';
import {
  BookOpen,
  GraduationCap,
  Languages,
  LayoutDashboard,
  type LucideIcon,
  Trophy,
  Zap,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

interface UserStats {
  wordsLearned: number;
  setsCompleted: number;
  streak: number;
  daysActive: number;
  totalReviews: number;
}

interface CourseProgress {
  courseId: string;
  title: string;
  slug: string;
  progress: number;
  completedLessons: number;
  totalLessons: number;
  isCompleted: boolean;
}

interface UserProgress {
  vocabulary: {
    total: number;
    mastered: number;
    dueForReview: number;
    boxDistribution: Array<{ box: number; count: number }>;
  };
  courses: CourseProgress[];
  grammar: {
    level: string | null;
    score: number | null;
    goal: string | null;
    streak: number;
    longestStreak: number;
  } | null;
  badges: Array<{ type: string; earnedAt: string }>;
}

function WelcomeSection({
  user,
  loading,
  dueCount,
  currentStreak,
  t,
}: {
  user: { name?: string | null } | null;
  loading: boolean;
  dueCount: number;
  currentStreak: number;
  t: (key: string) => string;
}) {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          {t('welcome')}
          {user?.name ? `, ${user.name}` : ''}!
        </h1>
        <p className="text-muted-foreground mt-1">
          {loading ? (
            <Skeleton className="h-4 w-48" />
          ) : dueCount > 0 ? (
            `${t('todayPlan')}: ${dueCount} words to review`
          ) : (
            `${t('todayPlan')}: You're all caught up!`
          )}
        </p>
      </div>
      <div className="flex items-center gap-4">
        {loading ? (
          <Skeleton className="h-10 w-24 rounded-full" />
        ) : (
          <div className="flex items-center gap-2 px-4 py-2 bg-orange-500/10 text-orange-600 rounded-full font-medium">
            <Zap className="h-4 w-4 fill-orange-600" />
            <span>
              {currentStreak} {t('streak')}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

function StatsCards({ stats }: { stats: UserStats }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <Card>
        <CardContent className="pt-4">
          <div className="text-center">
            <p className="text-3xl font-bold text-blue-600">{stats.wordsLearned}</p>
            <p className="text-sm text-muted-foreground">Words Learned</p>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="pt-4">
          <div className="text-center">
            <p className="text-3xl font-bold text-green-600">{stats.setsCompleted}</p>
            <p className="text-sm text-muted-foreground">Sets Completed</p>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="pt-4">
          <div className="text-center">
            <p className="text-3xl font-bold text-orange-600">{stats.streak}</p>
            <p className="text-sm text-muted-foreground">Day Streak</p>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="pt-4">
          <div className="text-center">
            <p className="text-3xl font-bold text-purple-600">{stats.totalReviews}</p>
            <p className="text-sm text-muted-foreground">Total Reviews</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function ModuleCard({
  module,
}: {
  module: {
    title: string;
    description: string;
    icon: LucideIcon;
    href: string;
    color: string;
    bg: string;
    progress: number;
    subtitle?: string;
  };
}) {
  return (
    <Link href={module.href}>
      <Card className="h-full hover:shadow-lg transition-all hover:border-primary/50 cursor-pointer group">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-lg font-semibold">{module.title}</CardTitle>
          <div
            className={`p-2 rounded-lg ${module.bg} ${module.color} group-hover:scale-110 transition-transform`}
          >
            <module.icon className="h-5 w-5" />
          </div>
        </CardHeader>
        <CardContent>
          <CardDescription className="mb-2">{module.description}</CardDescription>
          {module.subtitle && <p className="text-xs text-primary mb-2">{module.subtitle}</p>}
          {module.progress > 0 && (
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Progress</span>
                <span>{module.progress}%</span>
              </div>
              <Progress value={module.progress} className="h-1.5" />
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}

function RecommendedSection({
  progress,
  t,
}: {
  progress: UserProgress | null;
  t: (key: string) => string;
}) {
  const hasDueReview = progress?.vocabulary.dueForReview && progress.vocabulary.dueForReview > 0;
  const dueCount = progress?.vocabulary.dueForReview || 0;

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold flex items-center gap-2">
        <LayoutDashboard className="h-5 w-5 text-primary" />
        {t('recommended')}
      </h2>
      <Card className="bg-gradient-to-br from-primary/5 to-transparent border-primary/20">
        <CardContent className="p-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <h3 className="text-lg font-semibold">
              {hasDueReview ? 'Review Your Vocabulary' : 'Take a Placement Test'}
            </h3>
            <p className="text-muted-foreground max-w-xl">
              {hasDueReview
                ? `You have ${dueCount} words due for review. Keep your streak going!`
                : "Start your journey by finding out your current English level. We'll recommend a personalized learning path for you."}
            </p>
          </div>
          <Link href={hasDueReview ? '/vocabulary/review' : '/placement-test/start'}>
            <Button size="lg" className="gap-2">
              <Trophy className="h-4 w-4" />
              {hasDueReview ? 'Start Review' : 'Start Test'}
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}

export default function DashboardPage() {
  const t = useTranslations('dashboard');
  const { user, accessToken } = useAuthStore();
  const [stats, setStats] = useState<UserStats | null>(null);
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      if (!accessToken) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const [statsRes, progressRes] = await Promise.all([
          fetch('/api/analytics/user/stats', {
            headers: { Authorization: `Bearer ${accessToken}` },
          }),
          fetch('/api/analytics/user/progress', {
            headers: { Authorization: `Bearer ${accessToken}` },
          }),
        ]);

        if (statsRes.ok) {
          const statsData = await statsRes.json();
          setStats(statsData);
        }

        if (progressRes.ok) {
          const progressData = await progressRes.json();
          setProgress(progressData);
        }
      } catch (err) {
        console.error('Failed to fetch user data:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [accessToken]);

  // Calculate vocabulary progress percentage
  const vocabProgress =
    progress?.vocabulary.total && progress.vocabulary.total > 0
      ? Math.round((progress.vocabulary.mastered / progress.vocabulary.total) * 100)
      : 0;

  // Calculate average course progress
  const avgCourseProgress =
    progress?.courses.length && progress.courses.length > 0
      ? Math.round(
          progress.courses.reduce((sum, c) => sum + c.progress, 0) / progress.courses.length
        )
      : 0;

  const modules = [
    {
      title: 'Vocabulary',
      description: 'Master new words with spaced repetition',
      icon: Languages,
      href: '/vocabulary',
      color: 'text-blue-500',
      bg: 'bg-blue-500/10',
      progress: vocabProgress,
      subtitle: progress?.vocabulary.dueForReview
        ? `${progress.vocabulary.dueForReview} words due for review`
        : undefined,
    },
    {
      title: 'Exams',
      description: 'Prepare for IELTS, TOEIC, and more',
      icon: GraduationCap,
      href: '/exams',
      color: 'text-purple-500',
      bg: 'bg-purple-500/10',
      progress: 0,
      subtitle: undefined,
    },
    {
      title: 'Courses',
      description: 'Structured learning paths for all levels',
      icon: BookOpen,
      href: '/courses',
      color: 'text-green-500',
      bg: 'bg-green-500/10',
      progress: avgCourseProgress,
      subtitle: progress?.courses.length
        ? `${progress.courses.length} course${progress.courses.length > 1 ? 's' : ''} enrolled`
        : undefined,
    },
  ];

  const currentStreak = stats?.streak || progress?.grammar?.streak || 0;
  const dueCount = progress?.vocabulary.dueForReview || 0;

  return (
    <div className="container py-8 md:py-12 space-y-8">
      <WelcomeSection
        user={user}
        loading={loading}
        dueCount={dueCount}
        currentStreak={currentStreak}
        t={t}
      />

      {/* Streak & XP Section */}
      {!loading && accessToken && (
        <div className="grid gap-6 md:grid-cols-2">
          <StreakWidget accessToken={accessToken} />
          <ActivityHeatmap accessToken={accessToken} days={90} />
        </div>
      )}

      {/* Stats Cards */}
      {!loading && stats && <StatsCards stats={stats} />}

      {/* Quick Access / Modules */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {loading
          ? Array.from({ length: 3 }, (_, i) => `module-skeleton-${i}-${Date.now()}`).map((key) => (
              <Card key={key} className="h-full">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <Skeleton className="h-6 w-24" />
                  <Skeleton className="h-10 w-10 rounded-lg" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-4 w-full mb-4" />
                  <Skeleton className="h-2 w-full" />
                </CardContent>
              </Card>
            ))
          : modules.map((module) => <ModuleCard key={module.title} module={module} />)}
      </div>

      {/* Current Courses */}
      {!loading && progress?.courses && progress.courses.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Continue Learning</h2>
          <div className="grid gap-4">
            {progress.courses.slice(0, 3).map((course) => (
              <Link key={course.courseId} href={`/courses/${course.slug}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex-1">
                        <h3 className="font-medium">{course.title}</h3>
                        <p className="text-sm text-muted-foreground">
                          {course.completedLessons} / {course.totalLessons} lessons completed
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-lg font-bold">{course.progress}%</p>
                        </div>
                        <Progress value={course.progress} className="w-24 h-2" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}

      <RecommendedSection progress={progress} t={t} />
    </div>
  );
}
