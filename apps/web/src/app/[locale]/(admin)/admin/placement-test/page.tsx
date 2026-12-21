'use client';

import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@english-learning/ui';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useEffect, useState } from 'react';

interface PlacementQuestion {
  id: string;
  question: string;
  questionVi: string | null;
  type: string;
  level: string;
  category: string;
  published: boolean;
  order: number;
}

export default function AdminPlacementTestPage() {
  const t = useTranslations('admin');
  const [questions, setQuestions] = useState<PlacementQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterLevel, setFilterLevel] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const categories = ['Grammar', 'Vocabulary', 'Reading', 'Listening'];
  const levels = ['BEGINNER', 'ELEMENTARY', 'INTERMEDIATE', 'UPPER_INTERMEDIATE', 'ADVANCED'];

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/placement-test');
      if (response.ok) {
        const data = await response.json();
        setQuestions(data);
      }
    } catch (error) {
      console.error('Failed to fetch questions:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteQuestion = async (id: string) => {
    if (!confirm(t('placementTest.deleteConfirm'))) return;

    try {
      const response = await fetch(`/api/admin/placement-test/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setQuestions(questions.filter((q) => q.id !== id));
      }
    } catch (error) {
      console.error('Failed to delete question:', error);
    }
  };

  const filteredQuestions = questions.filter((q) => {
    const matchesSearch =
      q.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.questionVi?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLevel = filterLevel === 'all' || q.level === filterLevel;
    const matchesCategory = filterCategory === 'all' || q.category === filterCategory;

    return matchesSearch && matchesLevel && matchesCategory;
  });

  const getCategoryLabel = (category: string) => {
    const key = category.toLowerCase() as keyof typeof categoryLabels;
    const categoryLabels = {
      grammar: t('placementTest.categories.grammar'),
      vocabulary: t('placementTest.categories.vocabulary'),
      reading: t('placementTest.categories.reading'),
      listening: t('placementTest.categories.listening'),
    };
    return categoryLabels[key] || category;
  };

  const getLevelLabel = (level: string) => {
    const levelsLabels: Record<string, string> = {
      BEGINNER: t('levels.beginner'),
      ELEMENTARY: t('levels.elementary'),
      INTERMEDIATE: t('levels.intermediate'),
      UPPER_INTERMEDIATE: t('levels.upperIntermediate'),
      ADVANCED: t('levels.advanced'),
    };
    return levelsLabels[level] || level;
  };

  const stats = {
    total: questions.length,
    published: questions.filter((q) => q.published).length,
    byLevel: levels.reduce(
      (acc, level) => {
        acc[level] = questions.filter((q) => q.level === level).length;
        return acc;
      },
      {} as Record<string, number>
    ),
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{t('placementTest.title')}</h1>
          <p className="text-muted-foreground">{t('placementTest.description')}</p>
        </div>
        <Link href="/admin/placement-test/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            {t('placementTest.addQuestion')}
          </Button>
        </Link>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 md:grid-cols-5">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              {t('placementTest.totalQuestions')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">{t('placementTest.published')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.published}</div>
          </CardContent>
        </Card>
        {levels.slice(0, 3).map((level) => (
          <Card key={level}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">{getLevelLabel(level)}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.byLevel[level] || 0}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>{t('placementTest.filters')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={t('placementTest.searchPlaceholder')}
                  value={searchTerm}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setSearchTerm(e.target.value)
                  }
                  className="pl-8"
                />
              </div>
            </div>
            <Select value={filterLevel} onValueChange={setFilterLevel}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder={t('placementTest.filterByLevel')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('users.allLevels')}</SelectItem>
                {levels.map((level) => (
                  <SelectItem key={level} value={level}>
                    {getLevelLabel(level)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder={t('placementTest.filterByCategory')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('placementTest.allCategories')}</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {getCategoryLabel(category)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Questions List */}
      <Card>
        <CardHeader>
          <CardTitle>
            {t('placementTest.questions')} ({filteredQuestions.length})
          </CardTitle>
          <CardDescription>{t('placementTest.editHint')}</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">{t('common.loading')}</div>
          ) : filteredQuestions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {t('placementTest.noQuestions')}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredQuestions.map((question) => (
                <div
                  key={question.id}
                  className="flex items-start justify-between rounded-lg border p-4 hover:bg-accent/50 transition-colors"
                >
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge variant={question.published ? 'default' : 'secondary'}>
                        {question.published ? t('common.published') : t('common.draft')}
                      </Badge>
                      <Badge variant="outline">{getLevelLabel(question.level)}</Badge>
                      <Badge variant="outline">{getCategoryLabel(question.category)}</Badge>
                      <Badge variant="outline">{question.type}</Badge>
                    </div>
                    <p className="font-medium">{question.question}</p>
                    {question.questionVi && (
                      <p className="text-sm text-muted-foreground">{question.questionVi}</p>
                    )}
                  </div>
                  <div className="flex gap-2 ml-4">
                    <Link href={`/admin/placement-test/${question.id}/edit`}>
                      <Button variant="outline" size="sm">
                        <Pencil className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => deleteQuestion(question.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
