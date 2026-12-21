'use client';

import { Link } from '@/i18n/routing';
import { useAuthStore } from '@/stores/auth-store';
import { Button, Card, CardContent, CardHeader, CardTitle, Skeleton } from '@english-learning/ui';
import { ArrowLeft, BookMarked, Copy, Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';

interface SharedWordlist {
  id: string;
  name: string;
  shareCode: string;
  user: { id: string; name: string | null };
  items: Array<{
    id: string;
    entry: {
      id: string;
      word: string;
      pronunciation: string | null;
      partOfSpeech: string;
      level: string;
    };
  }>;
}

export default function SharedWordlistPage() {
  const t = useTranslations('shared');
  const params = useParams();
  const code = params.code as string;
  const { isAuthenticated, accessToken } = useAuthStore();
  const [wordlist, setWordlist] = useState<SharedWordlist | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCloning, setIsCloning] = useState(false);

  const fetchWordlist = useCallback(async () => {
    try {
      const response = await fetch(`/api/wordlists/shared/${code}`);
      if (response.ok) {
        const data = await response.json();
        setWordlist(data);
      }
    } catch (_error) {
      // noop
    } finally {
      setIsLoading(false);
    }
  }, [code]);

  useEffect(() => {
    fetchWordlist();
  }, [fetchWordlist]);

  const handleClone = async () => {
    if (!isAuthenticated || !accessToken) {
      toast.error(t('loginToClone'));
      return;
    }

    setIsCloning(true);
    try {
      const response = await fetch(`/api/wordlists/clone/${code}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (response.ok) {
        toast.success(t('cloned'));
      }
    } catch (_error) {
      toast.error(t('cloneError'));
    } finally {
      setIsCloning(false);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success(t('linkCopied'));
  };

  if (isLoading) {
    return (
      <div className="container py-12">
        <Skeleton className="h-8 w-64 mb-8" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  if (!wordlist) {
    return (
      <div className="container py-12 text-center">
        <BookMarked className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
        <h2 className="text-2xl font-bold mb-2">{t('notFound')}</h2>
        <p className="text-muted-foreground mb-6">{t('notFoundDescription')}</p>
        <Button asChild>
          <Link href="/vocabulary">{t('backToVocabulary')}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container py-8 md:py-12">
      <Link
        href="/vocabulary"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        {t('backToVocabulary')}
      </Link>

      <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">{wordlist.name}</h1>
          <p className="text-muted-foreground">
            {t('sharedBy', { name: wordlist.user.name || 'Anonymous' })} • {wordlist.items.length}{' '}
            {t('words')}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleCopyLink} className="gap-2">
            <Copy className="h-4 w-4" />
            {t('copyLink')}
          </Button>
          <Button onClick={handleClone} disabled={isCloning} className="gap-2">
            <Plus className="h-4 w-4" />
            {isCloning ? t('cloning') : t('addToMyLists')}
          </Button>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {wordlist.items.map((item) => (
          <Card key={item.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">{item.entry.word}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{item.entry.pronunciation}</span>
                <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
                  {item.entry.partOfSpeech}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
