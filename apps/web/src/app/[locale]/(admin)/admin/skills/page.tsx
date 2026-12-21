'use client';

import { Badge, Button, Input, Progress } from '@english-learning/ui';
import { BookOpen, Edit, Headphones, Mic, PenTool, Plus, Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

const skillIcons = { listening: Headphones, speaking: Mic, reading: BookOpen, writing: PenTool };
const mockSkills = [
  {
    id: 1,
    name: 'Listening',
    icon: 'listening',
    lessons: 20,
    students: 1234,
    completion: 78,
    status: 'published',
  },
  {
    id: 2,
    name: 'Speaking',
    icon: 'speaking',
    lessons: 18,
    students: 856,
    completion: 65,
    status: 'published',
  },
  {
    id: 3,
    name: 'Reading',
    icon: 'reading',
    lessons: 24,
    students: 2341,
    completion: 85,
    status: 'published',
  },
  {
    id: 4,
    name: 'Writing',
    icon: 'writing',
    lessons: 16,
    students: 654,
    completion: 72,
    status: 'draft',
  },
];

export default function SkillsManagement() {
  const t = useTranslations('admin');
  const [searchQuery, setSearchQuery] = useState('');
  const filteredSkills = mockSkills.filter((skill) =>
    skill.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">{t('skills.title')}</h1>
          <p className="text-muted-foreground">{t('skills.skill')}</p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" /> {t('common.add')}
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

      <div className="grid sm:grid-cols-2 gap-4">
        {filteredSkills.map((skill) => {
          const Icon = skillIcons[skill.icon as keyof typeof skillIcons];
          return (
            <div
              key={skill.id}
              className="bg-card rounded-xl border p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary to-info flex items-center justify-center text-white">
                  <Icon className="h-7 w-7" />
                </div>
                <Badge variant={skill.status === 'published' ? 'default' : 'secondary'}>
                  {skill.status === 'published' ? t('common.published') : t('common.draft')}
                </Badge>
              </div>
              <h3 className="text-xl font-semibold mb-2">{skill.name}</h3>
              <div className="text-sm text-muted-foreground mb-4">
                <p>
                  {skill.lessons} lessons • {skill.students.toLocaleString()} students
                </p>
              </div>
              <div className="mb-4">
                <div className="flex justify-between text-sm mb-1">
                  <span>{t('progress.completed')}</span>
                  <span>{skill.completion}%</span>
                </div>
                <Progress value={skill.completion} className="h-2" />
              </div>
              <Button variant="outline" className="w-full gap-2">
                <Edit className="h-4 w-4" /> {t('common.edit')}
              </Button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
