'use client';

import { Badge, Button, Input, Progress } from '@english-learning/ui';
import { BookOpen, ChevronRight, Edit, Plus, Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

const mockGrammarTopics = [
  { id: 1, name: 'Verb Tenses', lessons: 12, exercises: 48, completion: 85, status: 'published' },
  { id: 2, name: 'Articles', lessons: 6, exercises: 24, completion: 92, status: 'published' },
  { id: 3, name: 'Prepositions', lessons: 8, exercises: 32, completion: 78, status: 'published' },
  { id: 4, name: 'Conditionals', lessons: 5, exercises: 20, completion: 65, status: 'draft' },
  { id: 5, name: 'Passive Voice', lessons: 4, exercises: 16, completion: 45, status: 'draft' },
];

export default function GrammarManagement() {
  const t = useTranslations('admin');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTopics = mockGrammarTopics.filter((topic) =>
    topic.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">{t('grammar.title')}</h1>
          <p className="text-muted-foreground">{t('grammar.rules')}</p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" /> {t('grammar.addRule')}
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder={t('common.search')}
          className="pl-10"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="grid gap-4">
        {filteredTopics.map((topic) => (
          <div
            key={topic.id}
            className="bg-card rounded-xl border p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white">
                  <BookOpen className="h-6 w-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{topic.name}</h3>
                    <Badge variant={topic.status === 'published' ? 'default' : 'secondary'}>
                      {topic.status === 'published' ? t('common.published') : t('common.draft')}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {topic.lessons} lessons • {topic.exercises} exercises
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm font-medium">{topic.completion}%</p>
                  <Progress value={topic.completion} className="h-2 w-24" />
                </div>
                <Button variant="ghost" size="icon">
                  <Edit className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon">
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
