'use client';

import { PostCard } from '@/components/community/post-card';
import { Link } from '@/i18n/routing';
import { useAuthStore, useHydration } from '@/stores/auth-store';
import type { Category, Post } from '@/types/community';
import { Avatar, AvatarFallback, Button } from '@english-learning/ui';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, Flame, Lock, Users } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

async function fetchPosts(category?: string) {
  const params = new URLSearchParams();
  if (category) params.append('categoryId', category);

  const res = await fetch(`/api/community/posts?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch posts');
  return res.json() as Promise<{ posts: Post[]; total: number; hasMore: boolean }>;
}

async function fetchCategories() {
  const res = await fetch('/api/community/categories');
  if (!res.ok) throw new Error('Failed to fetch categories');
  return res.json() as Promise<Category[]>;
}

export default function CommunityPage() {
  const _t = useTranslations('community');
  const tCommon = useTranslations();
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();
  const { isAuthenticated } = useAuthStore();
  const hydrated = useHydration();

  const { data: postsData, isLoading: isLoadingPosts } = useQuery({
    queryKey: ['community-posts', selectedCategory],
    queryFn: () => fetchPosts(selectedCategory),
  });

  const { data: categories } = useQuery({
    queryKey: ['community-categories'],
    queryFn: fetchCategories,
  });

  return (
    <div className="container py-8 md:py-12">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-12">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border bg-muted/50 px-3 py-1 text-sm text-muted-foreground">
          <Users className="h-3 w-3" />
          <span>{_t('subtitle')}</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold mb-4">{_t('title')}</h1>
        <p className="text-muted-foreground text-lg">{_t('description')}</p>
      </div>

      <div className="grid md:grid-cols-12 gap-6 md:gap-8">
        {/* Main Content */}
        <div className="md:col-span-8 space-y-6">
          {/* Controls */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Flame className="h-5 w-5 text-warning" />
              <h2 className="text-xl font-bold">
                {selectedCategory
                  ? _t('categoryPosts', {
                      category:
                        categories?.find((c) => c.id === selectedCategory)?.name ||
                        _t('categories'),
                    })
                  : _t('trending')}
              </h2>
            </div>
            <Link href="/community/new">
              <Button>{_t('createPost')}</Button>
            </Link>
          </div>

          {/* Posts Feed */}
          <div className="space-y-4">
            {isLoadingPosts ? (
              // Loading Skeletons
              [1, 2, 3].map((i) => (
                <div key={i} className="bg-card rounded-xl border p-6 h-auto animate-pulse">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="h-10 w-10 rounded-full bg-muted" />
                    <div className="space-y-2">
                      <div className="h-4 w-32 bg-muted rounded" />
                      <div className="h-3 w-20 bg-muted rounded" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-4 w-full bg-muted rounded" />
                    <div className="h-4 w-3/4 bg-muted rounded" />
                  </div>
                </div>
              ))
            ) : postsData?.posts.length === 0 ? (
              // Empty State
              <div className="text-center py-12 border rounded-xl bg-muted/20">
                <BookOpen className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
                <h3 className="font-semibold mb-2">{_t('noPosts')}</h3>
                <p className="text-muted-foreground mb-4">{_t('beFirst')}</p>
                <Link href="/community/new">
                  <Button variant="outline">{_t('createPost')}</Button>
                </Link>
              </div>
            ) : (
              postsData?.posts.map((post, index) => (
                <PostCard key={post.id} post={post} index={index} />
              ))
            )}
          </div>

          {/* Login Gate */}
          {!isAuthenticated && hydrated && (
            <div className="bg-muted/50 rounded-xl border-2 border-dashed p-8 text-center mt-8">
              <Lock className="h-10 w-10 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">{_t('joinConversation')}</h3>
              <p className="text-muted-foreground mb-6">{_t('signInToPost')}</p>
              <div className="flex justify-center gap-3">
                <Link href="/login">
                  <Button variant="hero">{tCommon('nav.login')}</Button>
                </Link>
                <Link href="/register">
                  <Button variant="outline">{tCommon('auth.register.title')}</Button>
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="md:col-span-4 space-y-6">
          {/* Categories */}
          <div className="bg-card rounded-xl border p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">{_t('categories')}</h3>
              {selectedCategory && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-auto p-0 text-muted-foreground hover:text-foreground"
                  onClick={() => setSelectedCategory(undefined)}
                >
                  {_t('clear')}
                </Button>
              )}
            </div>

            <div className="space-y-1">
              {categories?.map((category) => (
                <button
                  type="button"
                  key={category.id}
                  onClick={() =>
                    setSelectedCategory(category.id === selectedCategory ? undefined : category.id)
                  }
                  className={`w-full flex items-center justify-between p-2 rounded-lg text-sm transition-colors ${
                    category.id === selectedCategory
                      ? 'bg-primary/10 text-primary font-medium'
                      : 'hover:bg-muted text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: category.color || '#94a3b8' }}
                    />
                    <span>{category.name}</span>
                  </div>
                  <span className="text-xs opacity-70">{category.postCount}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Active Members - keeping mock data for now as we don't have online status API yet */}
          <div className="bg-card rounded-xl border p-6">
            <h3 className="font-semibold mb-4">{_t('activeMembers')}</h3>
            <div className="flex -space-x-2 mb-4">
              {['MN', 'LT', 'HL', 'TP', 'VN'].map((initials) => (
                <Avatar key={initials} className="border-2 border-background">
                  <AvatarFallback className="bg-gradient-to-br from-primary to-info text-primary-foreground text-xs">
                    {initials}
                  </AvatarFallback>
                </Avatar>
              ))}
              <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs font-medium border-2 border-background">
                +99
              </div>
            </div>
            <p className="text-sm text-muted-foreground">{_t('onlineNow')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
