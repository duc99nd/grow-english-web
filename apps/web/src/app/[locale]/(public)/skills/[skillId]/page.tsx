'use client';

import { LessonCard, ProgressTracker } from '@/components/skills';
import { getLessonsBySkill } from '@/lib/data/skills';
import { useSkillsStore } from '@/lib/stores/skills-store';
import { useAuthStore, useHydration } from '@/stores/auth-store';
import type { EnglishLevel, SkillType } from '@/types/skills';
import {
  Badge,
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@english-learning/ui';
import { BookOpen, Headphones, Mic, PenTool } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

const skillIcons = {
  listening: Headphones,
  speaking: Mic,
  reading: BookOpen,
  writing: PenTool,
};

const skillColors = {
  listening: 'from-blue-500 to-cyan-500',
  speaking: 'from-rose-500 to-pink-500',
  reading: 'from-emerald-500 to-green-500',
  writing: 'from-amber-500 to-orange-500',
};

const skillNames = {
  listening: { en: 'Listening', vi: 'Nghe' },
  speaking: { en: 'Speaking', vi: 'Nói' },
  reading: { en: 'Reading', vi: 'Đọc' },
  writing: { en: 'Writing', vi: 'Viết' },
};

export default function SkillDetailPage() {
  const params = useParams();
  const router = useRouter();
  const skillId = params.skillId as SkillType;
  const { isAuthenticated } = useAuthStore();
  const hydrated = useHydration();

  // Validate skillId
  if (!['listening', 'speaking', 'reading', 'writing'].includes(skillId)) {
    router.push('/skills');
    return null;
  }

  useEffect(() => {
    if (hydrated && !isAuthenticated) {
      router.replace(`/login?redirect=/skills/${skillId}`);
    }
  }, [hydrated, isAuthenticated, router, skillId]);

  const [levelFilter, setLevelFilter] = useState<EnglishLevel | 'all'>('all');

  // Get all lessons for this skill
  const allLessons = getLessonsBySkill(skillId);

  // Get progress for all lessons
  const progress = useSkillsStore((state) => state.progress);

  if (!hydrated || !isAuthenticated) {
    return null;
  }

  // Filter lessons
  const filteredLessons = useMemo(() => {
    return allLessons.filter((lesson) => {
      if (levelFilter !== 'all' && lesson.level !== levelFilter) return false;
      return true;
    });
  }, [allLessons, levelFilter]);

  // Calculate stats
  const completedCount = allLessons.filter(
    (lesson) => progress[lesson.id]?.status === 'COMPLETED'
  ).length;

  const Icon = skillIcons[skillId];

  return (
    <div className="container py-8 md:py-12">
      {/* Header */}
      <div className="mb-8">
        <Button variant="ghost" size="sm" className="mb-4" onClick={() => router.push('/skills')}>
          ← Back to Skills
        </Button>

        <div className="flex items-start gap-4 mb-6">
          <div
            className={`w-16 h-16 rounded-2xl bg-gradient-to-r ${skillColors[skillId]} flex items-center justify-center text-white`}
          >
            <Icon className="h-8 w-8" />
          </div>
          <div className="flex-1">
            <h1 className="text-3xl md:text-4xl font-bold mb-2">{skillNames[skillId].en} Skills</h1>
            <p className="text-muted-foreground text-lg">{skillNames[skillId].vi}</p>
          </div>
        </div>

        <ProgressTracker
          current={completedCount}
          total={allLessons.length}
          skillType={skillId}
          className="max-w-md"
        />
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Filter by level:</span>
          <Select
            value={levelFilter}
            onValueChange={(value) => setLevelFilter(value as EnglishLevel | 'all')}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Levels</SelectItem>
              <SelectItem value="BEGINNER">Beginner</SelectItem>
              <SelectItem value="INTERMEDIATE">Intermediate</SelectItem>
              <SelectItem value="ADVANCED">Advanced</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Badge variant="secondary">
          {filteredLessons.length} lesson{filteredLessons.length !== 1 ? 's' : ''}
        </Badge>
      </div>

      {/* Lessons Grid */}
      {filteredLessons.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredLessons.map((lesson) => (
            <LessonCard key={lesson.id} lesson={lesson} progress={progress[lesson.id]} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-muted-foreground">
            No lessons found for this level. Try changing the filter.
          </p>
        </div>
      )}
    </div>
  );
}
