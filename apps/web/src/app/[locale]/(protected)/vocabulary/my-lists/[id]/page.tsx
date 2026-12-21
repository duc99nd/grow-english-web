'use client';

import { Link } from '@/i18n/routing';
import { useAuthStore } from '@/stores/auth-store';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Skeleton,
} from '@english-learning/ui';
import { ArrowLeft, BookOpen, Trash2, Volume2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';

interface WordlistItem {
  id: string;
  addedAt: string;
  entry: {
    id: string;
    word: string;
    pronunciation: string | null;
    partOfSpeech: string;
    level: string;
  };
}

interface Wordlist {
  id: string;
  name: string;
  isPublic: boolean;
  createdAt: string;
  items: WordlistItem[];
}

export default function WordlistDetailPage() {
  const t = useTranslations('wordlists');
  const params = useParams();
  const id = params.id as string;
  const { isAuthenticated, accessToken } = useAuthStore();
  const [wordlist, setWordlist] = useState<Wordlist | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchWordlist = useCallback(async () => {
    if (!accessToken || !id) return;
    try {
      const response = await fetch(`/api/wordlists/${id}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (response.ok) {
        const data = await response.json();
        setWordlist(data);
      }
    } catch (_error) {
      toast.error(t('fetchError'));
    } finally {
      setIsLoading(false);
    }
  }, [accessToken, id, t]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchWordlist();
    } else {
      setIsLoading(false);
    }
  }, [isAuthenticated, fetchWordlist]);

  const handleRemoveWord = async (entryId: string, word: string) => {
    if (!accessToken) return;

    try {
      const response = await fetch(`/api/wordlists/${id}/items/${entryId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (response.ok || response.status === 204) {
        setWordlist((prev) =>
          prev
            ? {
                ...prev,
                items: prev.items.filter((item) => item.entry.id !== entryId),
              }
            : null
        );
        toast.success(t('wordRemoved', { word }));
      }
    } catch (_error) {
      toast.error(t('removeError'));
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="container py-12">
        <Card className="max-w-md mx-auto text-center">
          <CardContent className="py-12">
            <BookOpen className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-xl font-bold mb-2">{t('loginRequired')}</h2>
            <p className="text-muted-foreground mb-6">{t('loginDescription')}</p>
            <Button asChild>
              <Link href="/login">{t('login')}</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container py-8 md:py-12">
        <Skeleton className="h-8 w-48 mb-4" />
        <Skeleton className="h-12 w-64 mb-8" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!wordlist) {
    return (
      <div className="container py-12">
        <Card className="max-w-md mx-auto text-center">
          <CardContent className="py-12">
            <BookOpen className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-xl font-bold mb-2">{t('notFound')}</h2>
            <Button asChild className="mt-4">
              <Link href="/vocabulary/my-lists">{t('backToLists')}</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container py-8 md:py-12">
      <Link
        href="/vocabulary/my-lists"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        {t('backToLists')}
      </Link>

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">{wordlist.name}</h1>
          <p className="text-muted-foreground">
            {wordlist.items.length} {t('words')}
            {wordlist.isPublic && (
              <Badge variant="secondary" className="ml-2">
                {t('public')}
              </Badge>
            )}
          </p>
        </div>
      </div>

      {wordlist.items.length === 0 ? (
        <Card className="p-12 text-center">
          <BookOpen className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">{t('emptyList')}</h3>
          <p className="text-muted-foreground mb-4">{t('emptyListDescription')}</p>
          <Button asChild>
            <Link href="/vocabulary">{t('browseVocabulary')}</Link>
          </Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {wordlist.items.map((item) => (
            <Card key={item.id} className="hover:shadow-md transition-all">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <CardTitle className="text-xl">{item.entry.word}</CardTitle>
                    {item.entry.pronunciation && (
                      <button
                        type="button"
                        className="text-muted-foreground hover:text-primary"
                        title="Play pronunciation"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                    onClick={() => handleRemoveWord(item.entry.id, item.entry.word)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  {item.entry.pronunciation && (
                    <span className="font-mono">{item.entry.pronunciation}</span>
                  )}
                  <Badge variant="outline">{item.entry.partOfSpeech}</Badge>
                  <Badge variant="secondary">{item.entry.level}</Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
