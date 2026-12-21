'use client';

import { cn } from '@english-learning/ui';
import { CheckCircle2, ChevronDown, ChevronUp, Clock, Lock, Play } from 'lucide-react';
import { useCallback, useState } from 'react';

interface LessonProgress {
  watchedSeconds: number;
  completed: boolean;
}

interface Lesson {
  id: string;
  title: string;
  titleVi: string | null;
  duration: number;
  type: string;
  isFree: boolean;
  progress?: LessonProgress | null;
}

interface Section {
  title: string;
  order: number;
  lessons: Lesson[];
  completedCount: number;
  totalDuration: number;
}

interface CourseSidebarProps {
  sections: Section[];
  currentLessonId: string | null;
  isEnrolled: boolean;
  onLessonSelect: (lessonId: string) => void;
  locale?: 'en' | 'vi';
}

export function CourseSidebar({
  sections,
  currentLessonId,
  isEnrolled,
  onLessonSelect,
  locale = 'vi',
}: CourseSidebarProps) {
  const [expandedSections, setExpandedSections] = useState<Set<number>>(() => {
    // Initially expand the section containing the current lesson
    const sectionWithCurrent = sections.findIndex((section) =>
      section.lessons.some((lesson) => lesson.id === currentLessonId)
    );
    return new Set([sectionWithCurrent >= 0 ? sectionWithCurrent : 0]);
  });

  const toggleSection = useCallback((index: number) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  }, []);

  const formatDuration = (minutes: number) => {
    if (minutes < 60) {
      return `${minutes}min`;
    }
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m > 0 ? `${h}h ${m}min` : `${h}h`;
  };

  const canAccessLesson = (lesson: Lesson) => {
    return isEnrolled || lesson.isFree;
  };

  return (
    <div className="h-full overflow-y-auto bg-card border-l">
      {/* Header */}
      <div className="sticky top-0 bg-card border-b p-4 z-10">
        <h2 className="font-semibold text-lg">
          {locale === 'vi' ? 'Nội dung khóa học' : 'Course content'}
        </h2>
        <p className="text-sm text-muted-foreground">
          {sections.reduce((acc, s) => acc + s.completedCount, 0)}/
          {sections.reduce((acc, s) => acc + s.lessons.length, 0)}{' '}
          {locale === 'vi' ? 'bài học' : 'lessons'}
        </p>
      </div>

      {/* Sections */}
      <div className="divide-y">
        {sections.map((section, sectionIndex) => {
          const isExpanded = expandedSections.has(sectionIndex);
          const sectionKey = `section-${section.order}-${sectionIndex}`;

          return (
            <div key={sectionKey}>
              {/* Section Header */}
              <button
                type="button"
                className="w-full p-4 flex items-center justify-between hover:bg-muted/50 transition-colors"
                onClick={() => toggleSection(sectionIndex)}
              >
                <div className="flex-1 text-left">
                  <h3 className="font-medium text-sm">{section.title}</h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    {section.completedCount}/{section.lessons.length} •{' '}
                    {formatDuration(section.totalDuration)}
                  </p>
                </div>
                {isExpanded ? (
                  <ChevronUp className="w-5 h-5 text-muted-foreground" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-muted-foreground" />
                )}
              </button>

              {/* Lessons */}
              {isExpanded && (
                <div className="bg-muted/30">
                  {section.lessons.map((lesson, lessonIndex) => {
                    const isCurrentLesson = lesson.id === currentLessonId;
                    const isCompleted = lesson.progress?.completed ?? false;
                    const hasAccess = canAccessLesson(lesson);
                    const lessonKey = `lesson-${lesson.id}-${lessonIndex}`;

                    return (
                      <button
                        key={lessonKey}
                        type="button"
                        className={cn(
                          'w-full p-3 pl-6 flex items-start gap-3 text-left transition-colors',
                          isCurrentLesson
                            ? 'bg-primary/10 border-l-2 border-primary'
                            : 'hover:bg-muted/50',
                          !hasAccess && 'opacity-60'
                        )}
                        onClick={() => hasAccess && onLessonSelect(lesson.id)}
                        disabled={!hasAccess}
                      >
                        {/* Status Icon */}
                        <div className="mt-0.5">
                          {isCompleted ? (
                            <CheckCircle2 className="w-4 h-4 text-success" />
                          ) : isCurrentLesson ? (
                            <Play className="w-4 h-4 text-primary" />
                          ) : !hasAccess ? (
                            <Lock className="w-4 h-4 text-muted-foreground" />
                          ) : (
                            <div className="w-4 h-4 rounded-full border-2 border-muted-foreground" />
                          )}
                        </div>

                        {/* Lesson Info */}
                        <div className="flex-1 min-w-0">
                          <p className={cn('text-sm truncate', isCurrentLesson && 'font-medium')}>
                            {locale === 'vi' && lesson.titleVi ? lesson.titleVi : lesson.title}
                          </p>
                          <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                            <Clock className="w-3 h-3" />
                            <span>{lesson.duration}min</span>
                            {lesson.isFree && !isEnrolled && (
                              <span className="px-1.5 py-0.5 bg-success/10 text-success rounded text-[10px] font-medium">
                                FREE
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
