'use client';

import { useExams } from '@/hooks/use-exams';
import { Badge, Button, Card, CardContent, Skeleton } from '@english-learning/ui';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  GraduationCap,
  Play,
  Target,
  Trophy,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';

const _examTypes = ['All', 'IELTS', 'TOEIC', 'Grammar', 'Vocabulary', 'Placement'];

export default function ExamsPage() {
  const t = useTranslations('exams');
  const { data, isLoading } = useExams();
  const exams = data?.exams || [];
  const stats = data?.stats || {
    total: 0,
    completed: 0,
    avgScore: '-',
  };

  if (isLoading) {
    return (
      <div className="container py-8 md:py-12">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <Skeleton className="h-6 w-32 mx-auto mb-4" />
          <Skeleton className="h-10 w-96 mx-auto mb-4" />
        </div>
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 w-full rounded-xl" />
          ))}
        </div>
        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 w-full rounded-xl" />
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
          <GraduationCap className="h-3 w-3" />
          {t('badge')}
        </Badge>
        <h1 className="text-3xl md:text-4xl font-bold mb-4">{t('title')}</h1>
        <p className="text-muted-foreground text-lg">{t('description')}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: t('stats.total'), value: stats.total, icon: BookOpen },
          { label: t('stats.completed'), value: stats.completed, icon: CheckCircle2 },
          { label: t('stats.avgScore'), value: stats.avgScore, icon: Trophy },
        ].map((stat) => (
          <div key={stat.label} className="bg-card rounded-xl border p-4 text-center">
            <stat.icon className="h-6 w-6 mx-auto mb-2 text-primary" />
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-sm text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Exam Grid */}
      <div className="space-y-4">
        {exams.map((exam) => (
          <Card key={exam.id} className="hover:shadow-md transition-all">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center ${exam.completed ? 'bg-success/20 text-success' : 'bg-primary/20 text-primary'}`}
                  >
                    {exam.completed ? (
                      <CheckCircle2 className="h-6 w-6" />
                    ) : (
                      <Target className="h-6 w-6" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-semibold">{exam.title}</h3>
                    <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                      <Badge variant="outline">{exam.type}</Badge>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {exam.duration}
                      </span>
                      <span>
                        {exam.questions} {t('card.questions')}
                      </span>
                      <Badge variant="secondary">{exam.level}</Badge>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  {exam.completed && exam.score && (
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">{t('card.score')}</p>
                      <p className="text-xl font-bold text-success">{exam.score}</p>
                    </div>
                  )}
                  <Button variant={exam.completed ? 'outline' : 'default'} className="gap-2">
                    <Play className="h-4 w-4" />
                    {exam.completed ? t('card.retry') : t('card.start')}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* CTA */}
      <div className="bg-gradient-to-r from-blue-500 to-indigo-500 rounded-2xl p-8 md:p-12 mt-12 text-center text-white">
        <h2 className="text-2xl md:text-3xl font-bold mb-4">{t('cta.title')}</h2>
        <p className="text-lg opacity-90 mb-6 max-w-xl mx-auto">{t('cta.description')}</p>
        <Link href="/placement-test">
          <Button
            variant="secondary"
            size="lg"
            className="bg-white text-blue-600 hover:bg-white/90 gap-2"
          >
            <Award className="h-5 w-5" />
            {t('cta.button')}
          </Button>
        </Link>
      </div>
    </div>
  );
}
