'use client';

import { useRouter } from '@/i18n/routing';
import { useAuthStore, useHydration } from '@/stores/auth-store';
import type { Category } from '@/types/community';
import {
  Button,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
} from '@english-learning/ui';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

async function fetchCategories() {
  const res = await fetch('/api/community/categories');
  if (!res.ok) throw new Error('Failed to fetch categories');
  return res.json() as Promise<Category[]>;
}

async function createPost(data: {
  title: string;
  content: string;
  categoryId: string;
  type: string;
  tags: string[];
}) {
  const res = await fetch('/api/community/posts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!res.ok) throw new Error('Failed to create post');
  return res.json();
}

export default function CreatePostPage() {
  const t = useTranslations('community.newPost');
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const hydrated = useHydration();

  useEffect(() => {
    if (hydrated && !isAuthenticated) {
      router.replace('/login?redirect=/community/new');
    }
  }, [hydrated, isAuthenticated, router]);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState(''); // TODO: Replace with Rich Text Editor later
  const [categoryId, setCategoryId] = useState('');
  const [postType, setPostType] = useState('DISCUSSION');
  const [tags, setTags] = useState('');

  const { data: categories } = useQuery({
    queryKey: ['community-categories'],
    queryFn: fetchCategories,
  });

  const mutation = useMutation({
    mutationFn: createPost,
    onSuccess: (_data) => {
      toast.success(t('success'));
      // router.push(`/community/posts/${data.id}`); // Or redirect to 'my posts'
      router.push('/community/my-posts');
    },
    onError: () => {
      toast.error(t('error'));
    },
  });

  if (!hydrated || !isAuthenticated) {
    return null;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content || !categoryId) {
      toast.error(t('requiredFields'));
      return;
    }

    const tagList = tags
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean);

    mutation.mutate({
      title,
      content,
      categoryId,
      type: postType,
      tags: tagList,
    });
  };

  return (
    <div className="container max-w-2xl py-8 md:py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">{t('title')}</h1>
        <p className="text-muted-foreground">{t('subtitle')}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="title">{t('form.title')}</Label>
          <Input
            id="title"
            placeholder={t('form.titlePlaceholder')}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            maxLength={200}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="category">{t('form.category')}</Label>
          <Select value={categoryId} onValueChange={setCategoryId} required>
            <SelectTrigger>
              <SelectValue placeholder={t('form.categoryPlaceholder')} />
            </SelectTrigger>
            <SelectContent>
              {categories?.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="type">{t('form.type')}</Label>
          <Select value={postType} onValueChange={setPostType} required>
            <SelectTrigger>
              <SelectValue placeholder={t('form.typePlaceholder')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="DISCUSSION">{t('form.types.discussion')}</SelectItem>
              <SelectItem value="QUESTION">{t('form.types.question')}</SelectItem>
              <SelectItem value="POLL">{t('form.types.poll')}</SelectItem>
              <SelectItem value="ANNOUNCEMENT">{t('form.types.announcement')}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="content">{t('form.content')}</Label>
          <Textarea
            id="content"
            placeholder={t('form.contentPlaceholder')}
            className="min-h-[200px]"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
          />
          <p className="text-xs text-muted-foreground">{t('form.markdownSupported')}</p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="tags">{t('form.tags')}</Label>
          <Input
            id="tags"
            placeholder={t('form.tagsPlaceholder')}
            value={tags}
            onChange={(e) => setTags(e.target.value)}
          />
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="ghost" onClick={() => router.back()}>
            {t('form.cancel')}
          </Button>
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {t('form.submit')}
          </Button>
        </div>
      </form>
    </div>
  );
}
