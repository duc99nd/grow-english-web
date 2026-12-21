'use client';

import { Link, useRouter } from '@/i18n/routing';
import { useAuthStore, useHydration } from '@/stores/auth-store';
import type { Post } from '@/types/community';
import { Badge, Button } from '@english-learning/ui';
import { useQuery } from '@tanstack/react-query';
import { Edit, Eye, MessageSquare, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';

async function fetchMyPosts() {
  const res = await fetch('/api/community/posts/my');
  if (!res.ok) throw new Error('Failed to fetch my posts');
  return res.json() as Promise<{ posts: Post[]; total: number }>;
}

export default function MyPostsPage() {
  const t = useTranslations('community.myPosts');
  const tCommunity = useTranslations('community');
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const hydrated = useHydration();

  useEffect(() => {
    if (hydrated && !isAuthenticated) {
      router.replace('/login?redirect=/community/my-posts');
    }
  }, [hydrated, isAuthenticated, router]);

  const { data, isLoading } = useQuery({
    queryKey: ['my-posts'],
    queryFn: fetchMyPosts,
    enabled: isAuthenticated, // Only fetch if authenticated
  });

  if (!hydrated || !isAuthenticated) {
    return null;
  }

  return (
    <div className="container py-8 md:py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">{t('title')}</h1>
          <p className="text-muted-foreground">{t('subtitle')}</p>
        </div>
        <Link href="/community/new">
          <Button>{tCommunity('createPost')}</Button>
        </Link>
      </div>

      <div className="space-y-4">
        {isLoading ? (
          <div className="text-center py-8">{t('loading')}</div>
        ) : data?.posts.length === 0 ? (
          <div className="text-center py-12 border rounded-xl bg-muted/20">
            <h3 className="font-semibold mb-2">{t('noPosts')}</h3>
            <p className="text-muted-foreground mb-4">{t('startSharing')}</p>
            <Link href="/community/new">
              <Button variant="outline">{t('createFirst')}</Button>
            </Link>
          </div>
        ) : (
          data?.posts.map((post) => (
            <div key={post.id} className="bg-card border rounded-xl p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant={post._count ? 'default' : 'secondary'} className="text-xs">
                      {/* We need to expose isHidden/status in the API for this to be accurate */}
                      {/* Assuming isHidden means Pending or Hidden */}
                      {t('published')}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {new Date(post.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <Link href={`/community/posts/${post.id}`}>
                    <h3 className="font-semibold text-lg hover:text-primary transition-colors mb-1">
                      {post.title}
                    </h3>
                  </Link>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <MessageSquare className="h-3 w-3" />
                      {post._count.comments} {t('comments')}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Link href={`/community/posts/${post.id}`}>
                    <Button variant="ghost" size="sm">
                      <Eye className="h-4 w-4 mr-2" />
                      {t('actions.view')}
                    </Button>
                  </Link>
                  {/* Edit/Delete to be implemented */}
                  <Button variant="ghost" size="sm" disabled>
                    <Edit className="h-4 w-4 mr-2" />
                    {t('actions.edit')}
                  </Button>
                  <Button variant="ghost" size="sm" className="text-destructive" disabled>
                    <Trash2 className="h-4 w-4 mr-2" />
                    {t('actions.delete')}
                  </Button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
