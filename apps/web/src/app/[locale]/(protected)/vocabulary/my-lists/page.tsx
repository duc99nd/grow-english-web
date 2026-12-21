'use client';

import { Link, useRouter } from '@/i18n/routing';
import { useAuthStore, useHydration } from '@/stores/auth-store';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  Skeleton,
} from '@english-learning/ui';
import { ArrowLeft, BookMarked, Plus, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';

interface Wordlist {
  id: string;
  name: string;
  createdAt: string;
  _count?: { items: number };
}

export default function MyWordlistsPage() {
  const t = useTranslations('wordlists');
  const router = useRouter();
  const { isAuthenticated, accessToken } = useAuthStore();
  const hydrated = useHydration();
  const [wordlists, setWordlists] = useState<Wordlist[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newListName, setNewListName] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    if (hydrated && !isAuthenticated) {
      router.replace('/login?redirect=/vocabulary/my-lists');
    }
  }, [hydrated, isAuthenticated, router]);

  const fetchWordlists = useCallback(async () => {
    if (!accessToken) return;
    try {
      const response = await fetch('/api/wordlists', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (response.ok) {
        const data = await response.json();
        setWordlists(data);
      }
    } catch (_error) {
      // noop
    } finally {
      setIsLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchWordlists();
    } else {
      setIsLoading(false);
    }
  }, [isAuthenticated, fetchWordlists]);

  const handleCreateList = async () => {
    if (!newListName.trim() || !accessToken) {
      toast.error(t('enterName'));
      return;
    }

    try {
      const response = await fetch('/api/wordlists', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ name: newListName }),
      });

      if (response.ok) {
        const newList = await response.json();
        setWordlists([newList, ...wordlists]);
        setNewListName('');
        setIsDialogOpen(false);
        toast.success(t('created', { name: newListName }));
      }
    } catch (_error) {
      toast.error(t('createError'));
    }
  };

  const handleDeleteList = async (id: string, name: string) => {
    if (!accessToken) return;

    try {
      const response = await fetch(`/api/wordlists/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (response.ok) {
        setWordlists(wordlists.filter((list) => list.id !== id));
        toast.success(t('deleted', { name }));
      }
    } catch (_error) {
      toast.error(t('deleteError'));
    }
  };

  if (!hydrated || !isAuthenticated) {
    return null;
  }

  if (isLoading) {
    return (
      <div className="container py-8 md:py-12">
        <Skeleton className="h-12 w-64 mb-8" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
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

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">{t('title')}</h1>
          <p className="text-muted-foreground">{t('subtitle')}</p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              {t('newWordlist')}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t('createTitle')}</DialogTitle>
              <DialogDescription>{t('createDescription')}</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <Input
                placeholder={t('namePlaceholder')}
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCreateList();
                }}
              />
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  {t('cancel')}
                </Button>
                <Button onClick={handleCreateList}>{t('create')}</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {wordlists.length === 0 ? (
        <Card className="p-12 text-center">
          <BookMarked className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">{t('empty')}</h3>
          <p className="text-muted-foreground mb-4">{t('emptyDescription')}</p>
          <Button onClick={() => setIsDialogOpen(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            {t('createWordlist')}
          </Button>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {wordlists.map((list) => (
            <Link key={list.id} href={`/vocabulary/my-lists/${list.id}`}>
              <Card className="hover:shadow-lg transition-all cursor-pointer h-full">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg">{list.name}</CardTitle>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleDeleteList(list.id, list.name);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      {list._count?.items || 0} {t('words')}
                    </span>
                    <Badge variant="outline">{new Date(list.createdAt).toLocaleDateString()}</Badge>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
