'use client';

import { CourseCard } from '@/components/cards';
import { useCourses } from '@/hooks/use-courses';
import { useDebounce } from '@/hooks/use-debounce';
import { Link } from '@/i18n/navigation';
import {
  Button,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
  cn,
} from '@english-learning/ui';
import { Grid3X3, List, Search, SlidersHorizontal } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

const levels = [
  'All Levels',
  'Beginner',
  'Elementary',
  'Intermediate',
  'Upper-Intermediate',
  'Advanced',
];
const goals = ['General', 'Business', 'Academic', 'Exam Prep', 'Travel'];
const examTypes = ['IELTS', 'TOEIC', 'TOEFL', 'CEFR'];

export default function CoursesPage() {
  const t = useTranslations('coursesPage');
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebounce(searchQuery, 500);
  const [selectedLevel, setSelectedLevel] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const { data, isLoading } = useCourses({
    search: debouncedSearchQuery,
    level: selectedLevel !== 'all' ? selectedLevel : undefined,
  });

  const [visibleCount, setVisibleCount] = useState(6);
  const filteredCourses = data?.courses || [];
  const paginatedCourses = filteredCourses.slice(0, visibleCount);

  const handleLoadMore = () => {
    setVisibleCount((prev) => prev + 6);
  };

  // Reset visible count when filters change
  useEffect(() => {
    // Reset visible count when filters change (using vars to satisfy exhaustive-deps)
    const _deps = [debouncedSearchQuery, selectedLevel];
    setVisibleCount(6);
  }, [debouncedSearchQuery, selectedLevel]);

  // Determine if we should show the loading skeleton for the grid
  // We show it if we are loading AND don't have existing data to show,
  // OR if we want to show a loading state while filtering (optional)
  const showSkeleton = isLoading && !data;

  return (
    <div className="container py-8 md:py-12">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-2">{t('title')}</h1>
        <p className="text-muted-foreground text-lg">{t('description')}</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row gap-4 mb-8">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={t('searchPlaceholder')}
            className="pl-10 h-12"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Filter Dropdowns */}
        <div className="flex flex-wrap gap-2 md:gap-3">
          <Select value={selectedLevel} onValueChange={setSelectedLevel}>
            <SelectTrigger className="w-[110px] md:w-[140px] h-10 md:h-12">
              <SelectValue placeholder={t('filters.level')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('filters.allLevels')}</SelectItem>
              {levels.slice(1).map((level) => (
                <SelectItem key={level} value={level}>
                  {level}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select defaultValue="all">
            <SelectTrigger className="w-[100px] md:w-[140px] h-10 md:h-12">
              <SelectValue placeholder={t('filters.goal')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('filters.allGoals')}</SelectItem>
              {goals.map((goal) => (
                <SelectItem key={goal} value={goal.toLowerCase()}>
                  {goal}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select defaultValue="all">
            <SelectTrigger className="w-[100px] md:w-[140px] h-10 md:h-12">
              <SelectValue placeholder={t('filters.exam')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('filters.allExams')}</SelectItem>
              {examTypes.map((exam) => (
                <SelectItem key={exam} value={exam.toLowerCase()}>
                  {exam}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button variant="outline" className="h-10 md:h-12 gap-2">
            <SlidersHorizontal className="h-4 w-4" />
            <span className="hidden sm:inline">{t('filters.more')}</span>
          </Button>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-muted-foreground">
          {t('results.showing', { count: filteredCourses.length })}
        </p>
        <div className="flex items-center gap-2">
          <Select defaultValue="recommended">
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder={t('results.sort.label')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="recommended">{t('results.sort.recommended')}</SelectItem>
              <SelectItem value="popular">{t('results.sort.popular')}</SelectItem>
              <SelectItem value="newest">{t('results.sort.newest')}</SelectItem>
              <SelectItem value="rating">{t('results.sort.rating')}</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex border rounded-lg">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'ghost'}
              size="icon"
              className="rounded-r-none border-r"
              onClick={() => setViewMode('grid')}
            >
              <Grid3X3 className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'ghost'}
              size="icon"
              className="rounded-l-none"
              onClick={() => setViewMode('list')}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {showSkeleton ? (
        /* Loading Skeleton */
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-80 w-full rounded-xl" />
          ))}
        </div>
      ) : (
        /* Course Grid */
        <div
          className={cn(
            'grid gap-4 md:gap-6',
            viewMode === 'grid' ? 'sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'
          )}
        >
          {paginatedCourses.map((course) => (
            <Link
              key={course.title}
              href={`/courses/${course.title.toLowerCase().replace(/\s+/g, '-')}`}
            >
              <CourseCard {...course} layout={viewMode} />
            </Link>
          ))}
        </div>
      )}

      {/* Load More - Only show if we have more results to show */}
      {!showSkeleton && visibleCount < filteredCourses.length && (
        <div className="text-center mt-12">
          <Button variant="outline" size="lg" onClick={handleLoadMore}>
            {t('loadMore')}
          </Button>
        </div>
      )}
    </div>
  );
}
