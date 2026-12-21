'use client';

import { PermissionGuard } from '@/components/admin/permission-guard';
import { Link } from '@/i18n/routing';
import { useAuthStore } from '@/stores/auth-store';
import { Badge, Button, Input, Skeleton } from '@english-learning/ui';
import { BookOpen, Edit, Plus, RefreshCw, Search, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useState } from 'react';

interface Course {
  id: string;
  slug: string;
  title: string;
  level: string;
  lessonCount: number;
  enrollments: number;
  status: string;
  published: boolean;
  thumbnail: string | null;
}

interface CoursesResponse {
  courses: Course[];
  total: number;
}

export default function CoursesManagement() {
  const t = useTranslations('admin');
  const { accessToken } = useAuthStore();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [total, setTotal] = useState(0);

  const fetchCourses = useCallback(async () => {
    if (!accessToken) return;

    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      if (searchQuery) params.set('search', searchQuery);

      const response = await fetch(`/api/courses?${params}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch courses');
      }

      const data: CoursesResponse = await response.json();
      setCourses(data.courses);
      setTotal(data.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  }, [accessToken, searchQuery]);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCourses();
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchCourses]);

  const getLevelLabel = (level: string) => {
    const levelKey = level.toLowerCase().replace('_', '') as keyof typeof levelMap;
    const levelMap = {
      beginner: t('levels.beginner'),
      elementary: t('levels.elementary'),
      intermediate: t('levels.intermediate'),
      upperintermediate: t('levels.upperIntermediate'),
      advanced: t('levels.advanced'),
      proficient: t('levels.proficient'),
    };
    return levelMap[levelKey] || level;
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <p className="text-destructive">{error}</p>
        <Button onClick={fetchCourses} variant="outline">
          <RefreshCw className="h-4 w-4 mr-2" />
          {t('common.retry')}
        </Button>
      </div>
    );
  }

  return (
    <PermissionGuard
      required="courses:read"
      fallback={<div className="p-4 text-center">{t('common.accessDenied')}</div>}
    >
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">{t('courses.title')}</h1>
            <p className="text-muted-foreground">
              {loading ? t('common.loading') : `${total} ${t('courses.totalCourses')}`}
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={fetchCourses} variant="outline" className="gap-2">
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              {t('common.refresh')}
            </Button>
            <PermissionGuard required="courses:write">
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                {t('courses.addCourse')}
              </Button>
            </PermissionGuard>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={t('courses.searchPlaceholder')}
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="grid gap-4">
          {loading ? (
            Array.from({ length: 4 }, (_, i) => `skeleton-${i}-${Date.now()}`).map((key) => (
              <div key={key} className="bg-card rounded-xl border p-4">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <Skeleton className="w-14 h-14 rounded-xl" />
                  <div className="flex-1">
                    <Skeleton className="h-5 w-48 mb-2" />
                    <Skeleton className="h-4 w-32 mb-2" />
                    <Skeleton className="h-2 w-40" />
                  </div>
                  <Skeleton className="h-8 w-20" />
                </div>
              </div>
            ))
          ) : courses.length === 0 ? (
            <div className="bg-card rounded-xl border p-8 text-center">
              <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-muted-foreground">{t('courses.noCourses')}</p>
            </div>
          ) : (
            courses.map((course) => (
              <div
                key={course.id}
                className="bg-card rounded-xl border p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary to-info flex items-center justify-center text-primary-foreground flex-shrink-0">
                    <BookOpen className="h-6 w-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold">{course.title}</h3>
                      <Badge variant={course.published ? 'default' : 'secondary'}>
                        {course.published ? t('common.published') : t('common.draft')}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-2">
                      <span>{getLevelLabel(course.level)}</span>
                      <span>•</span>
                      <span>
                        {course.lessonCount} {t('courses.lessons')}
                      </span>
                      <span>•</span>
                      <span>
                        {course.enrollments.toLocaleString()} {t('courses.students')}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link href={`/admin/courses/${course.slug}`}>
                      <Button variant="outline" size="sm" className="gap-1">
                        <Edit className="h-3 w-3" /> {t('common.edit')}
                      </Button>
                    </Link>
                    <Button variant="ghost" size="icon" title={t('common.delete')}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </PermissionGuard>
  );
}
