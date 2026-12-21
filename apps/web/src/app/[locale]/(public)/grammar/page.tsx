'use client';

import { type GrammarLesson, type GrammarTopic, useGrammarTopics } from '@/hooks/use-grammar';
import { useIsAuthenticated } from '@/stores';
import {
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Skeleton,
} from '@english-learning/ui';
import {
  BookMarked,
  CheckCircle2,
  ChevronRight,
  Clock,
  Flame,
  Lock,
  LogIn,
  Sparkles,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

function GrammarTopicCard({
  topic,
  onLessonClick,
}: { topic: GrammarTopic; onLessonClick: (lesson: GrammarLesson, topicSlug: string) => void }) {
  const t = useTranslations('grammar');
  const [expanded, setExpanded] = useState(false);
  const freeCount = topic.lessons.filter((l) => l.free).length;

  return (
    <div className="bg-card rounded-xl border overflow-hidden hover:shadow-lg transition-all duration-300">
      <button
        type="button"
        className="w-full text-left p-6 cursor-pointer block"
        onClick={() => setExpanded(!expanded)}
      >
        <span className="flex items-start justify-between mb-4 w-full">
          <span className="flex items-center gap-3">
            <span className="text-3xl">{topic.icon}</span>
            <span>
              <span className="text-lg font-semibold block">{topic.name}</span>
              <span className="text-sm text-muted-foreground block">{topic.nameVi}</span>
            </span>
          </span>
          <Badge variant="secondary">{topic.level}</Badge>
        </span>

        <span className="text-sm text-muted-foreground mb-4 block text-left">
          {topic.description}
        </span>

        <span className="flex items-center gap-4 text-sm text-muted-foreground w-full">
          <span className="flex items-center gap-1">
            <BookMarked className="h-4 w-4" />
            {topic.lessons.length} {t('card.lessons')}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            {topic.totalDuration}
          </span>
          <span className="flex items-center gap-1 text-success">
            <CheckCircle2 className="h-4 w-4" />
            {freeCount} {t('card.free')}
          </span>
        </span>

        <span className="flex items-center justify-center mt-4 text-primary w-full">
          <ChevronRight className={`h-5 w-5 transition-transform ${expanded ? 'rotate-90' : ''}`} />
          <span className="text-sm font-medium">
            {expanded ? t('card.collapse') : t('card.viewLessons')}
          </span>
        </span>
      </button>

      {expanded && (
        <div className="border-t bg-muted/30 p-4 space-y-2">
          {topic.lessons.map((lesson) => (
            <button
              type="button"
              key={lesson.id}
              className="w-full flex items-center justify-between p-3 bg-background rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
              onClick={() => onLessonClick(lesson, topic.slug)}
            >
              <span className="flex items-center gap-3">
                <span
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    lesson.free ? 'bg-success/20 text-success' : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {lesson.free ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <Lock className="h-4 w-4" />
                  )}
                </span>
                <span className="text-left">
                  <span className="font-medium text-sm block">{lesson.title}</span>
                  <span className="text-xs text-muted-foreground block">{lesson.titleVi}</span>
                </span>
              </span>
              <span className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground">{lesson.duration}</span>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function GrammarPage() {
  const t = useTranslations('grammar');
  const router = useRouter();
  const isAuthenticated = useIsAuthenticated();
  const [showLoginDialog, setShowLoginDialog] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState<{
    lesson: GrammarLesson;
    topicId: string;
  } | null>(null);

  const handleLessonClick = (lesson: GrammarLesson, topicSlug: string) => {
    if (!isAuthenticated) {
      setSelectedLesson({ lesson, topicId: topicSlug }); // Re-using existing state type, arguably should rename
      setShowLoginDialog(true);
      return;
    }

    if (!lesson.free) {
      setSelectedLesson({ lesson, topicId: topicSlug });
      setShowLoginDialog(true);
      return;
    }

    router.push(`/grammar/${topicSlug}/${lesson.slug}`);
  };

  const { data, isLoading } = useGrammarTopics();
  const grammarTopics = data?.topics || [];

  const stats = {
    topics: data?.stats.topics || 0,
    lessons: data?.stats.lessons || 0,
    freeLessons: grammarTopics.reduce((sum, t) => sum + t.lessons.filter((l) => l.free).length, 0),
    quizzes: grammarTopics.reduce((sum, t) => sum + t.lessons.filter((l) => l.hasQuiz).length, 0),
  };

  if (isLoading) {
    return (
      <div className="container py-8 md:py-12">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <Skeleton className="h-6 w-32 mx-auto mb-4" />
          <Skeleton className="h-10 w-3/4 mx-auto mb-4" />
          <Skeleton className="h-20 w-full mx-auto" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24 w-full rounded-xl" />
          ))}
        </div>
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-64 w-full rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container py-8 md:py-12">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-12">
        <Badge variant="secondary" className="mb-4 gap-1">
          <BookMarked className="h-3 w-3" />
          {t('badge')}
        </Badge>
        <h1 className="text-3xl md:text-4xl font-bold mb-4">{t('title')}</h1>
        <p className="text-muted-foreground text-lg">{t('description')}</p>

        {/* Daily Practice Button for logged-in users */}
        {isAuthenticated && (
          <Link href="/grammar/practice">
            <Button className="mt-6 gap-2 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600">
              <Flame className="h-4 w-4" />
              {t('practice.dailyPractice')}
            </Button>
          </Link>
        )}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
        {[
          { label: t('stats.topics'), value: `${stats.topics}+` },
          { label: t('stats.lessons'), value: `${stats.lessons}+` },
          { label: t('stats.exercises'), value: `${stats.quizzes}+` },
          { label: t('stats.free'), value: `${stats.freeLessons}+` },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-card rounded-xl border p-4 text-center hover:shadow-md transition-all"
          >
            <p className="text-2xl font-bold text-primary">{stat.value}</p>
            <p className="text-sm text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Grammar Topics */}
      <div className="grid md:grid-cols-2 gap-6 mb-12">
        {grammarTopics.map((topic) => (
          <GrammarTopicCard key={topic.id} topic={topic} onLessonClick={handleLessonClick} />
        ))}
      </div>

      {/* CTA */}
      <div className="bg-gradient-to-r from-rose-500 to-pink-500 rounded-2xl p-8 md:p-12 text-center text-white">
        <h2 className="text-2xl md:text-3xl font-bold mb-4">{t('cta.title')}</h2>
        <p className="text-lg opacity-90 mb-6 max-w-xl mx-auto">{t('cta.description')}</p>
        <Link href="/placement-test">
          <Button
            variant="secondary"
            size="lg"
            className="bg-white text-rose-600 hover:bg-white/90 gap-2"
          >
            <Sparkles className="h-5 w-5" />
            {t('cta.button')}
          </Button>
        </Link>
      </div>

      {/* Login Dialog */}
      <Dialog open={showLoginDialog} onOpenChange={setShowLoginDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Đăng nhập để tiếp tục</DialogTitle>
            <DialogDescription>
              {!isAuthenticated
                ? 'Bạn cần đăng nhập để truy cập bài học này.'
                : 'Bài học này yêu cầu tài khoản Premium.'}
            </DialogDescription>
          </DialogHeader>
          {selectedLesson && (
            <div className="p-4 bg-muted/50 rounded-lg">
              <p className="font-medium">{selectedLesson.lesson.title}</p>
              <p className="text-sm text-muted-foreground">{selectedLesson.lesson.titleVi}</p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowLoginDialog(false)}>
              Hủy
            </Button>
            <Button onClick={() => router.push('/auth/login')} className="gap-2">
              <LogIn className="h-4 w-4" />
              Đăng nhập
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
