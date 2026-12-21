'use client';

import { Badge, Button, Input, Progress } from '@english-learning/ui';
import { Award, Search, TrendingUp, Users } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

const mockProgress = [
  {
    id: 1,
    user: 'Minh Nguyen',
    coursesCompleted: 3,
    totalCourses: 5,
    hoursLearned: 45,
    streak: 15,
    level: 'B2',
  },
  {
    id: 2,
    user: 'Linh Tran',
    coursesCompleted: 5,
    totalCourses: 5,
    hoursLearned: 72,
    streak: 30,
    level: 'C1',
  },
  {
    id: 3,
    user: 'Hoang Le',
    coursesCompleted: 2,
    totalCourses: 4,
    hoursLearned: 28,
    streak: 7,
    level: 'B1',
  },
  {
    id: 4,
    user: 'Thanh Pham',
    coursesCompleted: 1,
    totalCourses: 3,
    hoursLearned: 12,
    streak: 3,
    level: 'A2',
  },
];

export default function ProgressManagement() {
  const t = useTranslations('admin');
  const [searchQuery, setSearchQuery] = useState('');
  const filteredProgress = mockProgress.filter((p) =>
    p.user.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalUsers = mockProgress.length;
  const avgStreak = Math.round(mockProgress.reduce((a, b) => a + b.streak, 0) / totalUsers);
  const avgHours = Math.round(mockProgress.reduce((a, b) => a + b.hoursLearned, 0) / totalUsers);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">{t('progress.title')}</h1>
          <p className="text-muted-foreground">{t('progress.inProgress')}</p>
        </div>
        <Button variant="outline">{t('common.downloadReport')}</Button>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-card rounded-xl border p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Users className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{totalUsers}</p>
              <p className="text-sm text-muted-foreground">{t('dashboard.activeUsers')}</p>
            </div>
          </div>
        </div>
        <div className="bg-card rounded-xl border p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-warning/10 flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-warning" />
            </div>
            <div>
              <p className="text-2xl font-bold">{avgStreak} days</p>
              <p className="text-sm text-muted-foreground">Avg. Streak</p>
            </div>
          </div>
        </div>
        <div className="bg-card rounded-xl border p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center">
              <Award className="h-5 w-5 text-success" />
            </div>
            <div>
              <p className="text-2xl font-bold">{avgHours}h</p>
              <p className="text-sm text-muted-foreground">Avg. Learning Time</p>
            </div>
          </div>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder={t('users.searchPlaceholder')}
          className="pl-10"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="bg-card rounded-xl border overflow-hidden">
        <table className="w-full">
          <thead className="bg-muted/50">
            <tr>
              <th className="text-left p-4 font-medium">{t('users.user')}</th>
              <th className="text-left p-4 font-medium">{t('progress.title')}</th>
              <th className="text-left p-4 font-medium">Hours</th>
              <th className="text-left p-4 font-medium">Streak</th>
              <th className="text-left p-4 font-medium">{t('users.level')}</th>
            </tr>
          </thead>
          <tbody>
            {filteredProgress.map((p) => (
              <tr key={p.id} className="border-t hover:bg-muted/30 transition-colors">
                <td className="p-4 font-medium">{p.user}</td>
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    <Progress
                      value={(p.coursesCompleted / p.totalCourses) * 100}
                      className="h-2 w-24"
                    />
                    <span className="text-sm text-muted-foreground">
                      {p.coursesCompleted}/{p.totalCourses}
                    </span>
                  </div>
                </td>
                <td className="p-4">{p.hoursLearned}h</td>
                <td className="p-4">{p.streak} days 🔥</td>
                <td className="p-4">
                  <Badge variant="outline">{p.level}</Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
