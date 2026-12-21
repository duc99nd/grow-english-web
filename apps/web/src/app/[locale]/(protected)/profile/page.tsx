'use client';

import { getInitials } from '@/components/layout/UserProfileDropdown';
import { Link } from '@/i18n/routing';
import { useAuthStore } from '@/stores/auth-store';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Skeleton,
} from '@english-learning/ui';
import { ArrowLeft, BookOpen, Calendar, Check, Flame, Save, Trophy } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

interface UserStats {
  wordsLearned: number;
  setsCompleted: number;
  streak: number;
  daysActive: number;
  totalReviews: number;
}

export default function ProfilePage() {
  const t = useTranslations('profile');
  const { user, isAuthenticated, accessToken } = useAuthStore();
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    if (user?.name) {
      setName(user.name);
    }
  }, [user]);

  useEffect(() => {
    async function fetchStats() {
      if (!accessToken) {
        setStatsLoading(false);
        return;
      }

      try {
        const response = await fetch('/api/analytics/user/stats', {
          headers: { Authorization: `Bearer ${accessToken}` },
        });

        if (response.ok) {
          const data = await response.json();
          setStats(data);
        }
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      } finally {
        setStatsLoading(false);
      }
    }

    fetchStats();
  }, [accessToken]);

  const handleSave = async () => {
    if (!name.trim() || !accessToken) return;

    setIsLoading(true);
    try {
      const response = await fetch('/api/users/me', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ name: name.trim() }),
      });

      if (response.ok) {
        setIsSaved(true);
        setTimeout(() => setIsSaved(false), 2000);
      }
    } catch (error) {
      console.error('Failed to update profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isAuthenticated || !user) {
    return (
      <div className="container py-12">
        <Skeleton className="h-96 w-full max-w-2xl mx-auto rounded-xl" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="container py-8 md:py-12">
        {/* Back link */}
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          {t('backToVocabulary')}
        </Link>

        <div className="max-w-2xl mx-auto space-y-6">
          {/* Profile Card */}
          <Card>
            <CardHeader>
              <CardTitle>{t('title')}</CardTitle>
              <CardDescription>{t('subtitle')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Avatar Section */}
              <div className="flex items-center gap-4">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={user.image || undefined} alt={user.name || 'User'} />
                  <AvatarFallback className="bg-primary/10 text-primary text-2xl font-semibold">
                    {getInitials(user.name)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold text-lg">{user.name || t('noName')}</p>
                  <p className="text-sm text-muted-foreground">{user.email}</p>
                </div>
              </div>

              {/* Edit Name */}
              <div className="space-y-2">
                <Label htmlFor="name">{t('displayName')}</Label>
                <div className="flex gap-2">
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t('namePlaceholder')}
                    className="max-w-sm"
                  />
                  <Button onClick={handleSave} disabled={isLoading || !name.trim()}>
                    {isSaved ? (
                      <>
                        <Check className="h-4 w-4 mr-2" />
                        {t('saved')}
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4 mr-2" />
                        {t('save')}
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Stats Card */}
          <Card>
            <CardHeader>
              <CardTitle>{t('stats.title')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-4 rounded-lg bg-orange-50 dark:bg-orange-950/30">
                  <Flame className="h-6 w-6 mx-auto mb-2 text-orange-500" />
                  {statsLoading ? (
                    <Skeleton className="h-8 w-12 mx-auto mb-1" />
                  ) : (
                    <p className="text-2xl font-bold text-orange-600">{stats?.streak || 0}</p>
                  )}
                  <p className="text-xs text-muted-foreground">{t('stats.streak')}</p>
                </div>
                <div className="text-center p-4 rounded-lg bg-blue-50 dark:bg-blue-950/30">
                  <BookOpen className="h-6 w-6 mx-auto mb-2 text-blue-500" />
                  {statsLoading ? (
                    <Skeleton className="h-8 w-12 mx-auto mb-1" />
                  ) : (
                    <p className="text-2xl font-bold text-blue-600">{stats?.wordsLearned || 0}</p>
                  )}
                  <p className="text-xs text-muted-foreground">{t('stats.wordsLearned')}</p>
                </div>
                <div className="text-center p-4 rounded-lg bg-green-50 dark:bg-green-950/30">
                  <Trophy className="h-6 w-6 mx-auto mb-2 text-green-500" />
                  {statsLoading ? (
                    <Skeleton className="h-8 w-12 mx-auto mb-1" />
                  ) : (
                    <p className="text-2xl font-bold text-green-600">{stats?.setsCompleted || 0}</p>
                  )}
                  <p className="text-xs text-muted-foreground">{t('stats.setsCompleted')}</p>
                </div>
                <div className="text-center p-4 rounded-lg bg-purple-50 dark:bg-purple-950/30">
                  <Calendar className="h-6 w-6 mx-auto mb-2 text-purple-500" />
                  {statsLoading ? (
                    <Skeleton className="h-8 w-12 mx-auto mb-1" />
                  ) : (
                    <p className="text-2xl font-bold text-purple-600">{stats?.daysActive || 0}</p>
                  )}
                  <p className="text-xs text-muted-foreground">{t('stats.daysActive')}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
