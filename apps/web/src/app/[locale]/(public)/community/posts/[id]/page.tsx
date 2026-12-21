'use client';

import { Link } from '@/i18n/routing';
import type { Post } from '@/types/community';
import { Avatar, AvatarFallback, Badge, Button, Separator, Textarea } from '@english-learning/ui';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  Flag,
  Heart,
  MessageSquare,
  MoreVertical,
  Share2,
  X,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { notFound, useParams } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';

// Types for comments
interface Comment {
  id: string;
  content: string;
  createdAt: string;
  author: {
    id: string;
    name: string;
    image?: string;
  };
  replies: Comment[];
}

async function fetchPost(id: string) {
  const res = await fetch(`/api/community/posts/${id}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error('Failed to fetch post');
  return res.json() as Promise<Post>;
}

async function fetchComments(postId: string) {
  const res = await fetch(`/api/community/posts/${postId}/comments`);
  if (!res.ok) throw new Error('Failed to fetch comments');
  return res.json() as Promise<Comment[]>;
}

async function createComment({
  postId,
  content,
  parentId,
}: { postId: string; content: string; parentId?: string }) {
  const res = await fetch(`/api/community/posts/${postId}/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content, parentId }),
  });
  if (!res.ok) throw new Error('Failed to add comment');
  return res.json();
}

function CommentItem({
  comment,
  onReply,
}: { comment: Comment; onReply: (id: string, authorName: string) => void }) {
  const t = useTranslations('community.post');
  return (
    <div className="bg-card border rounded-xl p-4 md:p-6 mb-4">
      <div className="flex items-start gap-4">
        <Avatar className="w-8 h-8">
          <AvatarFallback className="bg-muted text-xs">
            {comment.author.name.substring(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <span className="font-semibold text-sm">{comment.author.name}</span>
            <span className="text-xs text-muted-foreground mr-2">
              {new Date(comment.createdAt).toLocaleDateString()}
            </span>
          </div>
          <p className="text-sm text-foreground/90 mb-3 whitespace-pre-wrap">{comment.content}</p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onReply(comment.id, comment.author.name)}
              className="text-xs font-medium text-muted-foreground hover:text-foreground flex items-center gap-1"
            >
              {t('reply')}
            </button>
            <button
              type="button"
              className="text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              {t('like')}
            </button>
          </div>

          {/* Nested Replies */}
          {comment.replies && comment.replies.length > 0 && (
            <div className="mt-4 pl-4 border-l-2 space-y-4">
              {comment.replies.map((reply) => (
                <CommentItem key={reply.id} comment={reply} onReply={onReply} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Helper component for Loader2 since it wasn't imported
function Loader2({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  );
}

export default function PostDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const t = useTranslations('community.post');
  const queryClient = useQueryClient();
  const [commentContent, setCommentContent] = useState('');
  const [replyTo, setReplyTo] = useState<{ id: string; name: string } | null>(null);

  const {
    data: post,
    isLoading: isLoadingPost,
    error,
  } = useQuery({
    queryKey: ['community-post', id],
    queryFn: () => fetchPost(id),
  });

  const { data: comments, isLoading: isLoadingComments } = useQuery({
    queryKey: ['community-post-comments', id],
    queryFn: () => fetchComments(id),
    enabled: !!post,
  });

  const commentMutation = useMutation({
    mutationFn: createComment,
    onSuccess: () => {
      toast.success(t('success.commentAdded'));
      setCommentContent('');
      setReplyTo(null);
      queryClient.invalidateQueries({ queryKey: ['community-post-comments', id] });
    },
    onError: () => {
      toast.error(t('error.addComment'));
    },
  });

  const handleReply = (commentId: string, authorName: string) => {
    setReplyTo({ id: commentId, name: authorName });
    const form = document.getElementById('comment-form');
    form?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleCreateComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentContent.trim()) return;
    commentMutation.mutate({
      postId: id,
      content: commentContent,
      parentId: replyTo?.id,
    });
  };

  if (isLoadingPost) {
    return (
      <div className="container py-8 max-w-4xl space-y-8">
        <div className="h-8 w-24 bg-muted animate-pulse rounded" />
        <div className="h-12 w-3/4 bg-muted animate-pulse rounded" />
        <div className="space-y-4">
          <div className="h-4 w-full bg-muted animate-pulse rounded" />
          <div className="h-4 w-5/6 bg-muted animate-pulse rounded" />
          <div className="h-4 w-4/6 bg-muted animate-pulse rounded" />
        </div>
      </div>
    );
  }

  if (!post || error) {
    notFound();
  }

  return (
    <div className="container py-8 max-w-4xl">
      <div className="mb-6">
        <Link
          href="/community"
          className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t('backToCommunity')}
        </Link>
      </div>

      <article className="bg-card border rounded-xl overflow-hidden mb-8">
        <div className="p-6 md:p-8 space-y-6">
          {/* Header */}
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge
                variant="outline"
                style={{ borderColor: post.category.color, color: post.category.color }}
              >
                {post.category.name}
              </Badge>
              {post.tags.map((tag) => (
                <Badge key={tag} variant="secondary">
                  {tag}
                </Badge>
              ))}
            </div>

            <h1 className="text-2xl md:text-4xl font-bold">{post.title}</h1>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarFallback className="bg-primary/10 text-primary uppercase">
                    {post.author.name.substring(0, 2)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="font-medium">{post.author.name}</div>
                  <div className="text-xs text-muted-foreground flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {new Date(post.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <Button size="icon" variant="ghost">
                  <Bookmark className="h-4 w-4" />
                </Button>
                <Button size="icon" variant="ghost">
                  <Share2 className="h-4 w-4" />
                </Button>
                <Button size="icon" variant="ghost">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          <Separator />

          {/* Content */}
          <div className="prose dark:prose-invert max-w-none">
            {/* Render markdown content (placeholder for now) */}
            <div className="whitespace-pre-wrap">{post.content}</div>
          </div>

          <Separator />

          {/* Actions */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="outline" size="sm" className="gap-2">
                <Heart className="h-4 w-4" />
                {post._count.reactions} {t('likes')}
              </Button>
              <Button variant="ghost" size="sm" className="gap-2">
                <MessageSquare className="h-4 w-4" />
                {post._count.comments} {t('comments')}
              </Button>
            </div>
            <Button variant="ghost" size="sm" className="text-destructive gap-2">
              <Flag className="h-4 w-4" />
              {t('report')}
            </Button>
          </div>
        </div>
      </article>

      {/* Comments Section */}
      <div className="space-y-6">
        <h2 className="text-xl font-bold flex items-center gap-2">
          {t('comments')} <Badge variant="secondary">{comments?.length || 0}</Badge>
        </h2>

        {/* Comment Form */}
        <div id="comment-form" className="bg-card border rounded-xl p-6">
          <form onSubmit={handleCreateComment}>
            {replyTo && (
              <div className="flex items-center justify-between bg-muted/50 p-2 rounded mb-2 text-sm">
                <span>
                  {t('replyingTo')} <strong>{replyTo.name}</strong>
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-auto p-1"
                  onClick={() => setReplyTo(null)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            )}
            <Textarea
              placeholder={
                replyTo ? t('replyPlaceholder', { name: replyTo.name }) : t('commentPlaceholder')
              }
              className="mb-4 min-h-[100px]"
              value={commentContent}
              onChange={(e) => setCommentContent(e.target.value)}
            />
            <div className="flex justify-end">
              {replyTo && (
                <Button
                  type="button"
                  variant="ghost"
                  className="mr-2"
                  onClick={() => setReplyTo(null)}
                >
                  {t('cancel')}
                </Button>
              )}
              <Button type="submit" disabled={!commentContent.trim() || commentMutation.isPending}>
                {commentMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {replyTo ? t('postReply') : t('postComment')}
              </Button>
            </div>
          </form>
        </div>

        {/* Comments List */}
        <div className="space-y-4">
          {isLoadingComments ? (
            <div className="text-center py-6 text-muted-foreground">{t('loadingComments')}</div>
          ) : comments?.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">{t('noComments')}</div>
          ) : (
            comments?.map((comment) => (
              <CommentItem key={comment.id} comment={comment} onReply={handleReply} />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
