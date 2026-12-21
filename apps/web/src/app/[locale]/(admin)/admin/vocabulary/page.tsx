'use client';

import {
  Badge,
  Button,
  Card,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@english-learning/ui';
import { Edit, Plus, Search, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useState } from 'react';

export default function AdminVocabularyPage() {
  const t = useTranslations('admin');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterLevel, setFilterLevel] = useState('all');

  // Mock data - would come from API
  const vocabularySets = [
    {
      id: '1',
      title: 'Common English Words',
      slug: 'common-words-beginner',
      level: 'BEGINNER',
      wordCount: 20,
      published: true,
      createdAt: '2024-01-10',
    },
    {
      id: '2',
      title: 'IELTS Academic Vocabulary',
      slug: 'ielts-academic-words',
      level: 'INTERMEDIATE',
      wordCount: 5,
      published: true,
      createdAt: '2024-01-10',
    },
  ];

  const getLevelLabel = (level: string) => {
    const levels: Record<string, string> = {
      BEGINNER: t('levels.beginner'),
      ELEMENTARY: t('levels.elementary'),
      INTERMEDIATE: t('levels.intermediate'),
      UPPER_INTERMEDIATE: t('levels.upperIntermediate'),
      ADVANCED: t('levels.advanced'),
      PROFICIENT: t('levels.proficient'),
    };
    return levels[level] || level;
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">{t('vocabulary.title')}</h1>
          <p className="text-muted-foreground mt-1">{t('vocabulary.words')}</p>
        </div>
        <Link href="/admin/vocabulary/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            {t('vocabulary.addWord')}
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <Card className="p-4 mb-6">
        <div className="flex gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t('vocabulary.searchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <Select value={filterLevel} onValueChange={setFilterLevel}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder={t('users.filterByLevel')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('users.allLevels')}</SelectItem>
              <SelectItem value="BEGINNER">{t('levels.beginner')}</SelectItem>
              <SelectItem value="ELEMENTARY">{t('levels.elementary')}</SelectItem>
              <SelectItem value="INTERMEDIATE">{t('levels.intermediate')}</SelectItem>
              <SelectItem value="UPPER_INTERMEDIATE">{t('levels.upperIntermediate')}</SelectItem>
              <SelectItem value="ADVANCED">{t('levels.advanced')}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      {/* Table */}
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>{t('users.level')}</TableHead>
              <TableHead>{t('vocabulary.words')}</TableHead>
              <TableHead>{t('blog.status')}</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">{t('common.actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {vocabularySets.map((set) => (
              <TableRow key={set.id}>
                <TableCell className="font-medium">{set.title}</TableCell>
                <TableCell>
                  <code className="text-xs bg-muted px-2 py-1 rounded">{set.slug}</code>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{getLevelLabel(set.level)}</Badge>
                </TableCell>
                <TableCell>
                  {set.wordCount} {t('vocabulary.words')}
                </TableCell>
                <TableCell>
                  <Badge variant={set.published ? 'default' : 'secondary'}>
                    {set.published ? t('common.published') : t('common.draft')}
                  </Badge>
                </TableCell>
                <TableCell className="text-muted-foreground text-sm">{set.createdAt}</TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Link href={`/admin/vocabulary/${set.id}/edit`}>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <Edit className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
