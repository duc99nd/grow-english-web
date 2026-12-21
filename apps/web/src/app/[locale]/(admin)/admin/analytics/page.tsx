'use client';

import { useAuthStore } from '@/stores/auth-store';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Progress,
  Skeleton,
} from '@english-learning/ui';
import { Activity, BarChart3, RefreshCw, TrendingUp, Users } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

interface AnalyticsData {
  overview: {
    totalUsers: number;
    activeUsers: number;
    newUsersThisWeek: number;
    totalCourses: number;
    totalLessons: number;
    totalVocabularyWords: number;
    averageCompletionRate: number;
  };
  dau: Array<{ date: string; count: number }>;
  usersByLevel: Array<{ level: string; count: number }>;
  topCourses: Array<{
    id: string;
    title: string;
    enrollments: number;
    averageCompletion: number;
  }>;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

export default function AnalyticsPage() {
  const t = useTranslations('admin');
  const { accessToken } = useAuthStore();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const LEVEL_LABELS: Record<string, string> = {
    BEGINNER: t('levels.beginner'),
    ELEMENTARY: t('levels.elementary'),
    INTERMEDIATE: t('levels.intermediate'),
    UPPER_INTERMEDIATE: t('levels.upperIntermediate'),
    ADVANCED: t('levels.advanced'),
    PROFICIENT: t('levels.proficient'),
  };

  const fetchData = useCallback(async () => {
    if (!accessToken) return;

    try {
      setLoading(true);
      setError(null);

      const [overviewRes, dauRes, usersRes, coursesRes] = await Promise.all([
        fetch('/api/analytics/admin/overview', {
          headers: { Authorization: `Bearer ${accessToken}` },
        }),
        fetch('/api/analytics/admin/dau?days=7', {
          headers: { Authorization: `Bearer ${accessToken}` },
        }),
        fetch('/api/analytics/admin/users', {
          headers: { Authorization: `Bearer ${accessToken}` },
        }),
        fetch('/api/analytics/admin/courses', {
          headers: { Authorization: `Bearer ${accessToken}` },
        }),
      ]);

      if (!overviewRes.ok) throw new Error('Failed to fetch analytics data');

      const overview = await overviewRes.json();
      const dau = dauRes.ok ? await dauRes.json() : [];
      const usersByLevel = usersRes.ok ? await usersRes.json() : [];
      const topCourses = coursesRes.ok ? await coursesRes.json() : [];

      setData({ overview, dau, usersByLevel, topCourses });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Format DAU data for chart
  const dauChartData =
    data?.dau.map((d) => ({
      ...d,
      name: new Date(d.date).toLocaleDateString('en-US', { weekday: 'short' }),
    })) || [];

  // Format users by level for chart
  const levelChartData =
    data?.usersByLevel.map((d) => ({
      name: LEVEL_LABELS[d.level] || d.level,
      value: d.count,
    })) || [];

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <p className="text-destructive">{error}</p>
        <Button onClick={fetchData} variant="outline">
          <RefreshCw className="h-4 w-4 mr-2" />
          {t('common.retry')}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">{t('analytics.title')}</h1>
          <p className="text-muted-foreground">{t('analytics.overview')}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={fetchData} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            {t('common.refresh')}
          </Button>
          <Button variant="outline">{t('common.downloadReport')}</Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Users className="h-5 w-5 text-primary" />
              </div>
              {loading ? (
                <Skeleton className="h-12 w-24" />
              ) : (
                <div>
                  <p className="text-2xl font-bold">{data?.overview.totalUsers.toLocaleString()}</p>
                  <p className="text-sm text-muted-foreground">{t('dashboard.totalUsers')}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center">
                <Activity className="h-5 w-5 text-success" />
              </div>
              {loading ? (
                <Skeleton className="h-12 w-20" />
              ) : (
                <div>
                  <p className="text-2xl font-bold">{data?.overview.activeUsers}</p>
                  <p className="text-sm text-muted-foreground">{t('dashboard.last7Days')}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-info/10 flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-info" />
              </div>
              {loading ? (
                <Skeleton className="h-12 w-16" />
              ) : (
                <div>
                  <p className="text-2xl font-bold">+{data?.overview.newUsersThisWeek}</p>
                  <p className="text-sm text-muted-foreground">{t('dashboard.newUsersThisWeek')}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-warning/10 flex items-center justify-center">
                <BarChart3 className="h-5 w-5 text-warning" />
              </div>
              {loading ? (
                <Skeleton className="h-12 w-16" />
              ) : (
                <div>
                  <p className="text-2xl font-bold">{data?.overview.averageCompletionRate}%</p>
                  <p className="text-sm text-muted-foreground">{t('dashboard.completionRate')}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* DAU Chart */}
        <Card>
          <CardHeader>
            <CardTitle>
              {t('dashboard.activeUsers')} ({t('dashboard.last7Days')})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-64 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={dauChartData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="name" className="text-xs" />
                  <YAxis className="text-xs" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="count"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    dot={{ fill: 'hsl(var(--primary))' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Top Courses */}
        <Card>
          <CardHeader>
            <CardTitle>{t('dashboard.totalCourses')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {loading
              ? [1, 2, 3].map((n) => (
                  <div key={n} className="flex items-center gap-4">
                    <Skeleton className="h-8 w-8" />
                    <div className="flex-1">
                      <Skeleton className="h-4 w-32 mb-2" />
                      <Skeleton className="h-2 w-full" />
                    </div>
                    <Skeleton className="h-6 w-16" />
                  </div>
                ))
              : data?.topCourses.slice(0, 5).map((course, i) => (
                  <div key={course.id} className="flex items-center gap-4">
                    <span className="text-2xl font-bold text-muted-foreground">#{i + 1}</span>
                    <div className="flex-1">
                      <p className="font-medium">{course.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Progress value={course.averageCompletion} className="h-2 flex-1" />
                        <span className="text-sm text-muted-foreground">
                          {course.averageCompletion}%
                        </span>
                      </div>
                    </div>
                    <Badge variant="secondary">{course.enrollments.toLocaleString()}</Badge>
                  </div>
                ))}
          </CardContent>
        </Card>

        {/* Users by Level - Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle>{t('users.level')}</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-64 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={levelChartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${((percent ?? 0) * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {levelChartData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={COLORS[levelChartData.indexOf(entry) % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Content Stats - Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle>{t('dashboard.contentOverview')}</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-64 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart
                  data={[
                    { name: t('dashboard.totalCourses'), value: data?.overview.totalCourses || 0 },
                    { name: t('dashboard.totalLessons'), value: data?.overview.totalLessons || 0 },
                    {
                      name: t('dashboard.vocabularyWords'),
                      value: data?.overview.totalVocabularyWords || 0,
                    },
                  ]}
                  layout="vertical"
                >
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis type="number" className="text-xs" />
                  <YAxis type="category" dataKey="name" className="text-xs" width={80} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar dataKey="value" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
