'use client';

import { Link } from '@/i18n/routing';
import { useAuthStore } from '@/stores/auth-store';
import { Badge, Button, Skeleton } from '@english-learning/ui';
import {
  Activity,
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  FileText,
  Loader2,
  MoreHorizontal,
  Users,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

interface AdminOverview {
  totalUsers: number;
  activeUsers: number;
  totalCourses: number;
  totalLessons: number;
  totalVocabularyWords: number;
  newUsersThisWeek: number;
  averageCompletionRate: number;
}

interface ActivityItem {
  id: string;
  userId: string;
  userName: string;
  action: string;
  item: string;
  createdAt: string;
}

export default function AdminDashboard() {
  const t = useTranslations('admin');
  const { accessToken } = useAuthStore();
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const quickActions = [
    { label: t('dashboard.addNewCourse'), icon: BookOpen, href: '/admin/courses' },
    { label: t('dashboard.viewReports'), icon: BarChart3, href: '/admin/analytics' },
    { label: t('dashboard.manageUsers'), icon: Users, href: '/admin/users' },
    { label: t('dashboard.contentReview'), icon: FileText, href: '/admin/blog' },
  ];

  useEffect(() => {
    async function fetchData() {
      if (!accessToken) return;

      try {
        setLoading(true);
        const [overviewRes, activityRes] = await Promise.all([
          fetch('/api/analytics/admin/overview', {
            headers: { Authorization: `Bearer ${accessToken}` },
          }),
          fetch('/api/analytics/admin/activity?limit=5', {
            headers: { Authorization: `Bearer ${accessToken}` },
          }),
        ]);

        if (!overviewRes.ok || !activityRes.ok) {
          throw new Error('Failed to fetch dashboard data');
        }

        const overviewData = await overviewRes.json();
        const activityData = await activityRes.json();

        setOverview(overviewData);
        setActivity(activityData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [accessToken]);

  const statCards = overview
    ? [
        {
          label: t('dashboard.totalUsers'),
          value: overview.totalUsers.toLocaleString(),
          change: `+${overview.newUsersThisWeek}`,
          trend: 'up' as const,
          icon: Users,
          color: 'bg-blue-500',
        },
        {
          label: t('dashboard.activeUsers'),
          value: overview.activeUsers.toLocaleString(),
          change: t('dashboard.last7Days'),
          trend: 'up' as const,
          icon: Activity,
          color: 'bg-green-500',
        },
        {
          label: t('dashboard.totalCourses'),
          value: overview.totalCourses.toString(),
          change: t('common.published'),
          trend: 'up' as const,
          icon: BookOpen,
          color: 'bg-purple-500',
        },
        {
          label: t('dashboard.completionRate'),
          value: `${overview.averageCompletionRate}%`,
          change: t('dashboard.average'),
          trend: overview.averageCompletionRate >= 50 ? ('up' as const) : ('down' as const),
          icon: BarChart3,
          color: 'bg-amber-500',
        },
      ]
    : [];

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">{t('dashboard.failedToLoad')}</h2>
          <p className="text-muted-foreground">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">{t('dashboard.title')}</h1>
          <p className="text-muted-foreground">{t('dashboard.welcome')}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">{t('common.downloadReport')}</Button>
          <Link href="/admin/analytics">
            <Button variant="hero">{t('dashboard.viewAnalytics')}</Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading
          ? Array.from({ length: 4 }, (_, i) => `stat-skeleton-${i}-${Date.now()}`).map((key) => (
              <div key={key} className="bg-card rounded-xl border p-4">
                <Skeleton className="h-10 w-10 rounded-lg mb-3" />
                <Skeleton className="h-8 w-20 mb-1" />
                <Skeleton className="h-4 w-24" />
              </div>
            ))
          : statCards.map((stat) => (
              <div key={stat.label} className="bg-card rounded-xl border p-4">
                <div className="flex items-start justify-between mb-3">
                  <div
                    className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center text-white`}
                  >
                    <stat.icon className="h-5 w-5" />
                  </div>
                  <div
                    className={`flex items-center gap-1 text-xs font-medium ${stat.trend === 'up' ? 'text-success' : 'text-destructive'}`}
                  >
                    {stat.trend === 'up' ? (
                      <ArrowUpRight className="h-3 w-3" />
                    ) : (
                      <ArrowDownRight className="h-3 w-3" />
                    )}
                    {stat.change}
                  </div>
                </div>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            ))}
      </div>

      {/* Main Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <div className="lg:col-span-2 bg-card rounded-xl border">
          <div className="flex items-center justify-between p-4 border-b">
            <h2 className="font-semibold">{t('dashboard.recentActivity')}</h2>
            <Button variant="ghost" size="sm">
              {t('common.viewAll')}
            </Button>
          </div>
          <div className="p-4 space-y-4">
            {loading ? (
              Array.from({ length: 4 }, (_, i) => `activity-skeleton-${i}-${Date.now()}`).map(
                (key) => (
                  <div key={key} className="flex items-center gap-4">
                    <Skeleton className="w-10 h-10 rounded-full" />
                    <div className="flex-1">
                      <Skeleton className="h-4 w-3/4 mb-1" />
                      <Skeleton className="h-3 w-1/4" />
                    </div>
                  </div>
                )
              )
            ) : activity.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">{t('dashboard.noActivity')}</p>
            ) : (
              activity.map((item) => (
                <div key={item.id} className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-sm font-medium">
                    {item.userName
                      .split(' ')
                      .map((n) => n[0])
                      .join('')}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm">
                      <span className="font-medium">{item.userName}</span> {item.action}{' '}
                      <span className="font-medium">{item.item}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(item.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Actions & Stats */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <div className="bg-card rounded-xl border p-4">
            <h3 className="font-semibold mb-4">{t('dashboard.quickActions')}</h3>
            <div className="grid grid-cols-2 gap-2">
              {quickActions.map((action) => (
                <Link key={action.label} href={action.href}>
                  <Button variant="outline" className="w-full h-auto py-3 flex-col gap-2">
                    <action.icon className="h-5 w-5" />
                    <span className="text-xs">{action.label}</span>
                  </Button>
                </Link>
              ))}
            </div>
          </div>

          {/* Platform Health */}
          <div className="bg-card rounded-xl border p-4">
            <h3 className="font-semibold mb-4">{t('dashboard.platformHealth')}</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-success" />
                  <span className="text-sm">{t('dashboard.apiStatus')}</span>
                </div>
                <Badge variant="secondary" className="bg-success/10 text-success">
                  {t('dashboard.healthy')}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-success" />
                  <span className="text-sm">{t('dashboard.database')}</span>
                </div>
                <Badge variant="secondary" className="bg-success/10 text-success">
                  {t('dashboard.connected')}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-warning" />
                  <span className="text-sm">{t('dashboard.storage')}</span>
                </div>
                <Badge variant="secondary" className="bg-warning/10 text-warning">
                  75% {t('dashboard.used')}
                </Badge>
              </div>
            </div>
          </div>

          {/* Content Stats */}
          <div className="bg-gradient-to-br from-primary to-info rounded-xl p-4 text-primary-foreground">
            <h3 className="font-semibold mb-4">{t('dashboard.contentOverview')}</h3>
            <div className="space-y-3">
              {loading ? (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="h-6 w-6 animate-spin" />
                </div>
              ) : (
                <>
                  <div className="flex justify-between text-sm">
                    <span className="opacity-80">{t('dashboard.totalLessons')}</span>
                    <span className="font-bold">{overview?.totalLessons || 0}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="opacity-80">{t('dashboard.vocabularyWords')}</span>
                    <span className="font-bold">{overview?.totalVocabularyWords || 0}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="opacity-80">{t('dashboard.completionRate')}</span>
                    <span className="font-bold">{overview?.averageCompletionRate || 0}%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="opacity-80">{t('dashboard.newUsersThisWeek')}</span>
                    <span className="font-bold">+{overview?.newUsersThisWeek || 0}</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
