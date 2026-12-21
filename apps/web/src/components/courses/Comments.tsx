'use client';

import { apiFetch } from '@/lib/api-client';
import { useAuthStore } from '@/stores/auth-store';
import { Avatar, AvatarFallback, AvatarImage, Button, Textarea, cn } from '@english-learning/ui';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { formatDistanceToNow } from 'date-fns';
import { Loader2, MessageCircle, Send, ThumbsUp, Trash2, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

interface User {
  id: string;
  name: string | null;
  image: string | null;
  role: string | null;
}

export interface Comment {
  id: string;
  content: string;
  createdAt: string;
  user: User;
  _count?: {
    replies: number;
    reactions: number;
  };
  replies?: Comment[];
}

interface CommentsProps {
  lessonId: string;
  slug: string;
}

export function Comments({ lessonId, slug }: CommentsProps) {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const router = useRouter();
  const [content, setContent] = useState('');
  const [replyTo, setReplyTo] = useState<{ id: string; name: string } | null>(null);

  // Fetch comments
  const { data, isLoading } = useQuery({
    queryKey: ['comments', lessonId],
    queryFn: async () => {
      const res = await apiFetch<{ items: Comment[]; nextCursor?: string }>(
        `/courses/${slug}/lessons/${lessonId}/comments`
      );
      return res;
    },
  });

  // Add comment/reply
  const addMutation = useMutation({
    mutationFn: async (vars: { content: string; parentId?: string }) => {
      return apiFetch(`/courses/${slug}/lessons/${lessonId}/comments`, {
        method: 'POST',
        body: JSON.stringify(vars),
      });
    },
    onSuccess: () => {
      setContent('');
      setReplyTo(null);
      queryClient.invalidateQueries({ queryKey: ['comments', lessonId] });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    addMutation.mutate({
      content,
      parentId: replyTo?.id,
    });
  };

  // Delete comment
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiFetch(`/comments/${id}`, { method: 'DELETE' });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', lessonId] });
    },
  });

  if (isLoading) return <div>Loading comments...</div>;

  return (
    <div className="space-y-6">
      {/* Input */}
      {user ? (
        <form onSubmit={handleSubmit} className="space-y-3">
          {replyTo && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 p-2 rounded">
              <span>Replying to {replyTo.name}</span>
              <button
                type="button"
                onClick={() => setReplyTo(null)}
                className="hover:text-foreground"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}
          <div className="flex gap-4">
            <Avatar className="w-10 h-10">
              <AvatarImage src={user.image || undefined} />
              <AvatarFallback>{user.name?.[0]?.toUpperCase() || 'U'}</AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-2">
              <Textarea
                placeholder={
                  replyTo ? 'Write a reply...' : 'Ask a question or share your thoughts...'
                }
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="min-h-[80px]"
              />
              <div className="flex justify-end">
                <Button type="submit" disabled={!content.trim() || addMutation.isPending}>
                  {addMutation.isPending ? (
                    'Posting...'
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Post
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </form>
      ) : (
        <div className="bg-muted/30 p-4 rounded-lg text-center">
          <p className="text-muted-foreground mb-2">
            Please log in to ask questions or post comments.
          </p>
          <Button variant="outline" onClick={() => router.push('/login')}>
            Log In
          </Button>
        </div>
      )}

      {/* List */}
      <div className="space-y-6">
        {isLoading ? (
          <div className="flex justify-center p-4">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : data?.items.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">
            No comments yet. Be the first to ask!
          </div>
        ) : (
          data?.items.map((comment: Comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              onReply={(c) => setReplyTo({ id: c.id, name: c.user.name || 'Unknown User' })}
              onDelete={(id) => deleteMutation.mutate(id)}
              currentUserId={user?.id}
            />
          ))
        )}
      </div>
    </div>
  );
}

function CommentItem({
  comment,
  depth = 0,
  onReply,
  onDelete,
  currentUserId,
}: {
  comment: Comment;
  depth?: number;
  onReply: (comment: Comment) => void;
  onDelete: (id: string) => void;
  currentUserId?: string;
}) {
  const [isLiked, setIsLiked] = useState(false); // Optimistic UI state
  const [likeCount, setLikeCount] = useState(comment._count?.reactions || 0);

  const queryClient = useQueryClient();

  const toggleLikeMutation = useMutation({
    mutationFn: async () => {
      const res = await apiFetch<{ added: boolean; updated?: boolean }>(
        `/comments/${comment.id}/react`,
        { method: 'POST' }
      );
      return res;
    },
    onMutate: () => {
      // Optimistic update
      const previousState = { isLiked, likeCount };
      setIsLiked(!isLiked);
      setLikeCount((prev) => (isLiked ? prev - 1 : prev + 1));
      return previousState;
    },
    onError: (_err, _newTodo, context) => {
      if (context) {
        setIsLiked(context.isLiked);
        setLikeCount(context.likeCount);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments'] });
    },
  });

  const handleLike = () => {
    if (!currentUserId) return; // Or show login
    toggleLikeMutation.mutate();
  };

  const hasReplies =
    (comment.replies && comment.replies.length > 0) || (comment._count?.replies || 0) > 0;
  const isOwner = currentUserId === comment.user.id;

  return (
    <div className={cn('group animate-in fade-in transition-all', depth > 0 && 'mt-4')}>
      <div className="flex gap-3">
        <Avatar className="w-8 h-8 shrink-0">
          <AvatarImage src={comment.user.image || undefined} />
          <AvatarFallback>{comment.user.name?.[0]?.toUpperCase() || 'U'}</AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="bg-muted/30 p-3 rounded-lg">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sm">{comment.user.name}</span>
                {comment.user.role === 'ADMIN' && (
                  <span className="text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded font-medium">
                    Admin
                  </span>
                )}
                <span className="text-xs text-muted-foreground">
                  {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                </span>
              </div>
              {isOwner && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => onDelete(comment.id)}
                >
                  <Trash2 className="w-3 h-3 text-destructive" />
                </Button>
              )}
            </div>
            <p className="text-sm break-words whitespace-pre-wrap">{comment.content}</p>
          </div>

          <div className="flex items-center gap-4 mt-1 ml-1">
            <button
              type="button"
              className={cn(
                'flex items-center gap-1 text-xs font-medium transition-colors hover:text-primary',
                isLiked ? 'text-primary' : 'text-muted-foreground'
              )}
              onClick={handleLike}
            >
              <ThumbsUp className={cn('w-3 h-3', isLiked && 'fill-current')} />
              {likeCount > 0 && <span>{likeCount}</span>}
              <span>Like</span>
            </button>
            <button
              type="button"
              className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-primary transition-colors"
              onClick={() => onReply(comment)}
            >
              <MessageCircle className="w-3 h-3" />
              Reply
            </button>
          </div>

          {/* Nested Replies Rendering */}
          {hasReplies && (
            <div className="mt-2">
              {depth < 3 ? (
                // Render children recursively directly if depth is small
                <div className="pl-4 border-l-2 space-y-4">
                  {comment.replies?.map((reply) => (
                    <CommentItem
                      key={reply.id}
                      comment={reply}
                      depth={depth + 1}
                      onReply={onReply}
                      onDelete={onDelete}
                      currentUserId={currentUserId}
                    />
                  ))}
                </div>
              ) : (
                // If too deep, maybe show a "View more replies" button or just flat list logic
                // For now, let's allow depth up to 5
                <div className="pl-4 border-l-2 space-y-4">
                  {comment.replies?.map((reply) => (
                    <CommentItem
                      key={reply.id}
                      comment={reply}
                      depth={depth + 1}
                      onReply={onReply}
                      onDelete={onDelete}
                      currentUserId={currentUserId}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
