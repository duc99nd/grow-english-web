'use client';

import { apiFetch } from '@/lib/api-client';
import { Badge, Button, Card } from '@english-learning/ui';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Bug,
  ChevronDown,
  Clock,
  Rocket,
  Shield,
  Sparkles,
  Trash2,
  Zap,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useCallback, useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';

interface ChangelogEntry {
  id: string;
  version: string;
  title: string;
  content: string;
  type: 'FEATURE' | 'IMPROVEMENT' | 'FIX' | 'BREAKING' | 'DEPRECATED' | 'SECURITY';
  publishedAt: string;
  author?: { id: string; name: string; image: string | null };
}

interface ChangelogResponse {
  items: ChangelogEntry[];
  total: number;
  page: number;
  totalPages: number;
}

const TYPE_ICONS = {
  FEATURE: Sparkles,
  IMPROVEMENT: Zap,
  FIX: Bug,
  BREAKING: AlertTriangle,
  DEPRECATED: Trash2,
  SECURITY: Shield,
};

const TYPE_COLORS = {
  FEATURE: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
  IMPROVEMENT: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  FIX: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
  BREAKING: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  DEPRECATED: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400',
  SECURITY: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
};

export default function ChangelogPage() {
  const t = useTranslations('changelog');
  const locale = useLocale();
  const [entries, setEntries] = useState<ChangelogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [filter, setFilter] = useState<string | null>(null);

  const formatDate = useCallback(
    (dateString: string): string => {
      const date = new Date(dateString);
      return new Intl.DateTimeFormat(locale === 'vi' ? 'vi-VN' : 'en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }).format(date);
    },
    [locale]
  );

  const loadMore = useCallback(async () => {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
        ...(filter && { type: filter }),
      });
      const data = await apiFetch<ChangelogResponse>(`/changelog?${params}`);
      setEntries((prev) => (page === 1 ? data.items : [...prev, ...data.items]));
      setHasMore(page < data.totalPages);
    } catch {
      // Handle error silently
    } finally {
      setLoading(false);
    }
  }, [page, filter]);

  useEffect(() => {
    loadMore();
  }, [loadMore]);

  const handleFilterChange = useCallback((type: string | null) => {
    setFilter(type);
    setPage(1);
    setEntries([]);
    setLoading(true);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-4">
            <Rocket className="w-4 h-4" />
            <span className="text-sm font-medium">{t('badge')}</span>
          </div>
          <h1 className="text-4xl font-bold mb-4">{t('title')}</h1>
          <p className="text-muted-foreground text-lg">{t('subtitle')}</p>
        </motion.div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2 justify-center mb-8">
          <Button
            variant={filter === null ? 'default' : 'outline'}
            size="sm"
            onClick={() => handleFilterChange(null)}
          >
            {t('filterAll')}
          </Button>
          {Object.keys(TYPE_ICONS).map((type) => {
            const Icon = TYPE_ICONS[type as keyof typeof TYPE_ICONS];
            return (
              <Button
                key={type}
                variant={filter === type ? 'default' : 'outline'}
                size="sm"
                onClick={() => handleFilterChange(type)}
                className="gap-1"
              >
                <Icon className="w-3.5 h-3.5" />
                {t(`types.${type}` as `types.${keyof typeof TYPE_ICONS}`)}
              </Button>
            );
          })}
        </div>

        {/* Timeline */}
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-0.5 bg-border -translate-x-1/2" />

          {loading && entries.length === 0 ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
          ) : entries.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">{t('empty')}</p>
            </Card>
          ) : (
            <div className="space-y-8">
              {entries.map((entry, index) => {
                const Icon = TYPE_ICONS[entry.type];
                const color = TYPE_COLORS[entry.type];

                return (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="relative pl-10 md:pl-0"
                  >
                    {/* Timeline dot */}
                    <div className="absolute left-4 md:left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-primary ring-4 ring-background" />

                    {/* Content */}
                    <Card
                      className={`md:w-[calc(50%-2rem)] ${index % 2 === 0 ? 'md:mr-auto' : 'md:ml-auto'} p-6 hover:shadow-lg transition-shadow`}
                    >
                      <div className="flex items-start gap-3 mb-3">
                        <div className={`p-2 rounded-lg ${color}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge variant="outline" className="font-mono">
                              {entry.version}
                            </Badge>
                            <Badge className={color}>
                              {t(`types.${entry.type}` as `types.${typeof entry.type}`)}
                            </Badge>
                          </div>
                          <h3 className="text-lg font-semibold mt-2">{entry.title}</h3>
                        </div>
                      </div>

                      <div className="prose prose-sm dark:prose-invert max-w-none">
                        <ReactMarkdown>{entry.content}</ReactMarkdown>
                      </div>

                      <div className="flex items-center gap-2 mt-4 text-sm text-muted-foreground">
                        <Clock className="w-3.5 h-3.5" />
                        <time>{formatDate(entry.publishedAt)}</time>
                        {entry.author && (
                          <>
                            <span>•</span>
                            <span>{entry.author.name}</span>
                          </>
                        )}
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* Load more */}
          {hasMore && entries.length > 0 && (
            <div className="flex justify-center mt-8">
              <Button
                variant="outline"
                onClick={() => setPage((p) => p + 1)}
                disabled={loading}
                className="gap-2"
              >
                {loading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
                {t('loadMore')}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
