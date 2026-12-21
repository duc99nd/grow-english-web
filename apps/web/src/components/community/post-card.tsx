'use client';

import { Link } from '@/i18n/routing';
import { Avatar, AvatarFallback, Badge } from '@english-learning/ui';
import { motion } from 'framer-motion';
import { Bookmark, Heart, MessageSquare, Share2 } from 'lucide-react';

interface PostCardProps {
  post: {
    id: string;
    title: string;
    content: string; // Should extract excerpt from this
    createdAt: string;
    author: {
      name: string;
      image?: string;
      level?: string;
    };
    category: {
      name: string;
      color?: string;
    };
    tags: string[];
    _count: {
      reactions: number;
      comments: number;
    };
  };
  index?: number;
}

export function PostCard({ post, index = 0 }: PostCardProps) {
  // Simple excerpt generation
  const excerpt = `${post.content.replace(/<[^>]*>?/gm, '').slice(0, 150)}...`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.4 }}
      whileHover={{ y: -4 }}
      className="bg-card rounded-xl border p-6 hover:shadow-md transition-shadow"
    >
      <div className="flex items-start gap-4">
        <Avatar className="h-10 w-10">
          <AvatarFallback className="bg-primary/10 text-primary uppercase">
            {post.author.name.substring(0, 2)}
          </AvatarFallback>
          {/* Add AvatarImage if available */}
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-medium">{post.author.name}</span>
            {post.author.level && (
              <Badge variant="secondary" className="text-xs">
                {post.author.level}
              </Badge>
            )}
            <span className="text-xs text-muted-foreground">
              • {new Date(post.createdAt).toLocaleDateString()}
            </span>
          </div>
          <Link href={`/community/posts/${post.id}`}>
            <h3 className="font-semibold mb-2 line-clamp-1 hover:text-primary transition-colors">
              {post.title}
            </h3>
          </Link>
          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{excerpt}</p>
          <div className="flex flex-wrap gap-2 mb-4">
            <Badge
              variant="outline"
              className="text-xs"
              style={{ borderColor: post.category.color, color: post.category.color }}
            >
              {post.category.name}
            </Badge>
            {post.tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <button
              type="button"
              className="flex items-center gap-1 hover:text-destructive transition-colors"
            >
              <Heart className="h-4 w-4" />
              {post._count.reactions}
            </button>
            <Link
              href={`/community/posts/${post.id}#comments`}
              className="flex items-center gap-1 hover:text-primary transition-colors"
            >
              <MessageSquare className="h-4 w-4" />
              {post._count.comments}
            </Link>
            <button
              type="button"
              className="flex items-center gap-1 hover:text-primary transition-colors"
            >
              <Bookmark className="h-4 w-4" />
            </button>
            <button
              type="button"
              className="flex items-center gap-1 hover:text-primary transition-colors"
            >
              <Share2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
