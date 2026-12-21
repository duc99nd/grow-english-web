'use client';

import { CourseSidebar, LessonTabs } from '@/components/courses';
import {
  useCourseLearn,
  useEnrollCourse,
  useMarkComplete,
  useUpdateProgress,
  useVideoUrl,
} from '@/hooks/use-course-learn';
import { Button, Progress, Skeleton } from '@english-learning/ui';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useLocale } from 'next-intl';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useMemo, useState } from 'react';

// Dynamic imports for heavy components
const VideoPlayer = dynamic(
  () => import('@/components/courses/VideoPlayer').then((m) => m.VideoPlayer),
  {
    ssr: false,
    loading: () => <Skeleton className="aspect-video w-full rounded-lg" />,
  }
);

const QuizRenderer = dynamic(
  () => import('@/components/courses/QuizRenderer').then((m) => m.QuizRenderer),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[400px] w-full rounded-lg" />,
  }
);

const MOCK_QUESTIONS = [
  {
    id: '1',
    question: 'What is the primary goal of this lesson?',
    options: [
      'To learn vocabulary',
      'To improve grammar',
      'To practice listening',
      'To master pronunciation',
    ],
    correctAnswer: 0,
    explanation: 'This lesson focuses on essential vocabulary.',
  },
  {
    id: '2',
    question: 'Which word is a synonym for "Fast"?',
    options: ['Slow', 'Quick', 'Heavy', 'Light'],
    correctAnswer: 1,
  },
];

// ============================================================================
// SUB-COMPONENTS (Extracted to reduce cognitive complexity)
// ============================================================================

function LoadingState() {
  return (
    <div className="min-h-screen flex">
      <div className="flex-1 p-4">
        <Skeleton className="w-full aspect-video rounded-lg" />
        <Skeleton className="h-10 w-64 mt-4" />
        <Skeleton className="h-20 w-full mt-4" />
      </div>
      <div className="w-80 border-l">
        <Skeleton className="h-full" />
      </div>
    </div>
  );
}

interface ErrorStateProps {
  locale: 'en' | 'vi';
  onBack: () => void;
}

function ErrorState({ locale, onBack }: ErrorStateProps) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-2">
          {locale === 'vi' ? 'Không tìm thấy khóa học' : 'Course not found'}
        </h1>
        <Button onClick={onBack}>
          {locale === 'vi' ? 'Quay lại danh sách' : 'Back to courses'}
        </Button>
      </div>
    </div>
  );
}

interface EnrollPromptProps {
  locale: 'en' | 'vi';
  onEnroll: () => void;
  isPending: boolean;
}

function EnrollPrompt({ locale, onEnroll, isPending }: EnrollPromptProps) {
  return (
    <div className="aspect-video flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
      <div className="text-center p-8">
        <h2 className="text-2xl font-bold mb-4">
          {locale === 'vi' ? 'Đăng ký để xem khóa học' : 'Enroll to access this course'}
        </h2>
        <p className="text-muted-foreground mb-6 max-w-md">
          {locale === 'vi'
            ? 'Đăng ký miễn phí để theo dõi tiến độ và truy cập tất cả bài học.'
            : 'Enroll for free to track your progress and access all lessons.'}
        </p>
        <Button size="lg" onClick={onEnroll} disabled={isPending}>
          {isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
          {locale === 'vi' ? 'Đăng ký ngay' : 'Enroll Now'}
        </Button>
      </div>
    </div>
  );
}

interface ContentRendererProps {
  isEnrolled: boolean;
  isFree: boolean;
  lessonType: string;
  isVideoLoading: boolean;
  videoUrl: string | null;
  currentLesson: {
    title: string;
    progress?: { watchedSeconds: number } | null;
  } | null;
  locale: 'en' | 'vi';
  onProgress: (watched: number, total: number) => void;
  onComplete: () => void;
  onNextLesson: () => void;
  hasNext: boolean;
  onEnroll: () => void;
  enrollPending: boolean;
}

function ContentRenderer({
  isEnrolled,
  isFree,
  lessonType,
  isVideoLoading,
  videoUrl,
  currentLesson,
  locale,
  onProgress,
  onComplete,
  onNextLesson,
  hasNext,
  onEnroll,
  enrollPending,
}: ContentRendererProps) {
  // Not enrolled and not free
  if (!isEnrolled && !isFree) {
    return <EnrollPrompt locale={locale} onEnroll={onEnroll} isPending={enrollPending} />;
  }

  // Quiz lesson
  if (lessonType === 'quiz') {
    return (
      <div className="bg-background h-full w-full py-8">
        <QuizRenderer
          questions={MOCK_QUESTIONS}
          onComplete={() => {
            onComplete();
          }}
          onNext={onNextLesson}
        />
      </div>
    );
  }

  // Video loading
  if (isVideoLoading) {
    return (
      <div className="aspect-video flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-white animate-spin" />
      </div>
    );
  }

  // Video available
  if (videoUrl) {
    return (
      <VideoPlayer
        videoUrl={videoUrl}
        title={currentLesson?.title || ''}
        onProgress={onProgress}
        onComplete={onComplete}
        initialProgress={currentLesson?.progress?.watchedSeconds || 0}
        onNext={onNextLesson}
        hasNext={hasNext}
      />
    );
  }

  // No video
  return (
    <div className="aspect-video flex items-center justify-center text-white">
      {locale === 'vi' ? 'Video không khả dụng' : 'Video not available'}
    </div>
  );
}

// ============================================================================
// CUSTOM HOOKS (Extracted to reduce component complexity)
// ============================================================================

function useCourseNavigation(course: ReturnType<typeof useCourseLearn>['data']) {
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);

  const effectiveCurrentLessonId = useMemo(() => {
    if (selectedLessonId) return selectedLessonId;
    if (course?.enrollment?.currentLessonId) return course.enrollment.currentLessonId;
    if (course?.sections?.[0]?.lessons?.[0]?.id) return course.sections[0].lessons[0].id;
    return null;
  }, [selectedLessonId, course]);

  const currentLesson = useMemo(() => {
    if (!course || !effectiveCurrentLessonId) return null;
    for (const section of course.sections) {
      const lesson = section.lessons.find((l) => l.id === effectiveCurrentLessonId);
      if (lesson) return lesson;
    }
    return null;
  }, [course, effectiveCurrentLessonId]);

  const nextLessonId = useMemo(() => {
    if (!course || !effectiveCurrentLessonId) return null;
    let foundCurrent = false;
    for (const section of course.sections) {
      for (const lesson of section.lessons) {
        if (foundCurrent) return lesson.id;
        if (lesson.id === effectiveCurrentLessonId) {
          foundCurrent = true;
        }
      }
    }
    return null;
  }, [course, effectiveCurrentLessonId]);

  const handleLessonSelect = useCallback((lessonId: string) => {
    setSelectedLessonId(lessonId);
  }, []);

  const handleNextLesson = useCallback(() => {
    if (nextLessonId) {
      setSelectedLessonId(nextLessonId);
    }
  }, [nextLessonId]);

  return {
    effectiveCurrentLessonId,
    currentLesson,
    nextLessonId,
    handleLessonSelect,
    handleNextLesson,
  };
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function CourseLearnPage() {
  const params = useParams();
  const router = useRouter();
  const locale = useLocale() as 'en' | 'vi';
  const slug = params.slug as string;

  // Data fetching
  const { data: course, isLoading, error } = useCourseLearn(slug);
  const enrollMutation = useEnrollCourse(slug);
  const updateProgressMutation = useUpdateProgress(slug);
  const markCompleteMutation = useMarkComplete(slug);

  // Navigation logic (extracted to custom hook)
  const {
    effectiveCurrentLessonId,
    currentLesson,
    nextLessonId,
    handleLessonSelect,
    handleNextLesson,
  } = useCourseNavigation(course);

  // Video URL
  const { data: videoData, isLoading: isVideoLoading } = useVideoUrl(
    slug,
    effectiveCurrentLessonId
  );

  // Handlers
  const handleProgress = useCallback(
    (watchedSeconds: number, totalSeconds: number) => {
      if (effectiveCurrentLessonId && course?.isEnrolled) {
        updateProgressMutation.mutate({
          lessonId: effectiveCurrentLessonId,
          watchedSeconds: Math.floor(watchedSeconds),
          totalSeconds: Math.floor(totalSeconds),
        });
      }
    },
    [effectiveCurrentLessonId, course?.isEnrolled, updateProgressMutation]
  );

  const handleComplete = useCallback(() => {
    if (effectiveCurrentLessonId && course?.isEnrolled) {
      markCompleteMutation.mutate(effectiveCurrentLessonId);
    }
  }, [effectiveCurrentLessonId, course?.isEnrolled, markCompleteMutation]);

  const handleEnroll = useCallback(() => {
    enrollMutation.mutate();
  }, [enrollMutation]);

  // Early returns for loading/error states
  if (isLoading) {
    return <LoadingState />;
  }

  if (error || !course) {
    return <ErrorState locale={locale} onBack={() => router.push('/courses')} />;
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="sticky top-0 z-20 bg-background border-b px-4 py-3 flex items-center gap-4">
          <Link href={`/courses/${slug}`} className="text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex-1 min-w-0">
            <h1 className="font-semibold truncate">
              {locale === 'vi' && course.titleVi ? course.titleVi : course.title}
            </h1>
          </div>
          {course.isEnrolled && (
            <div className="flex items-center gap-2">
              <Progress value={course.progress.percent} className="w-32 h-2" />
              <span className="text-sm text-muted-foreground">{course.progress.percent}%</span>
            </div>
          )}
        </header>

        {/* Content Area */}
        <div className="bg-black min-h-[400px]">
          <ContentRenderer
            isEnrolled={course.isEnrolled}
            isFree={currentLesson?.isFree ?? false}
            lessonType={currentLesson?.type ?? 'video'}
            isVideoLoading={isVideoLoading}
            videoUrl={videoData?.url ?? null}
            currentLesson={currentLesson}
            locale={locale}
            onProgress={handleProgress}
            onComplete={handleComplete}
            onNextLesson={handleNextLesson}
            hasNext={!!nextLessonId}
            onEnroll={handleEnroll}
            enrollPending={enrollMutation.isPending}
          />
        </div>

        {/* Lesson Info Tabs */}
        <div className="flex-1 border-t">
          {effectiveCurrentLessonId && (
            <LessonTabs
              description={currentLesson?.description}
              transcript={currentLesson?.transcript}
              attachments={currentLesson?.attachments}
              lessonId={effectiveCurrentLessonId}
              slug={slug}
              instructor={course.instructor}
              locale={locale}
            />
          )}
        </div>
      </div>

      {/* Sidebar */}
      <aside className="w-full lg:w-80 xl:w-96 border-t lg:border-t-0 lg:border-l order-first lg:order-last">
        <CourseSidebar
          sections={course.sections}
          currentLessonId={effectiveCurrentLessonId}
          isEnrolled={course.isEnrolled}
          onLessonSelect={handleLessonSelect}
          locale={locale}
        />
      </aside>
    </div>
  );
}
