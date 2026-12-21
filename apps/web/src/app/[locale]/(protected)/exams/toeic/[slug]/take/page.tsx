'use client';

import { AudioPlayer } from '@/components/exams/AudioPlayer';
import { ExamTimer } from '@/components/exams/ExamTimer';
import { QuestionBubble, QuestionCard } from '@/components/exams/QuestionCard';
import { useRouter } from '@/i18n/routing';
import { useAuthStore } from '@/stores/auth-store';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Button,
  Card,
  Skeleton,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@english-learning/ui';
import { BookOpen, ChevronLeft, ChevronRight, Headphones, Send } from 'lucide-react';
import { use, useCallback, useEffect, useState } from 'react';

interface Question {
  id: string;
  question: string;
  questionType: string;
  options: string[];
  audioUrl?: string;
  imageUrl?: string;
  order: number;
  points: number;
}

interface Section {
  id: string;
  name: string;
  skill: string;
  duration?: number;
  audioUrl?: string;
  passage?: string;
  instructions?: string;
  order: number;
  questions: Question[];
}

interface ToeicExam {
  id: string;
  title: string;
  duration: number;
  listeningParts: Section[];
  readingParts: Section[];
}

export default function ToeicTakePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const router = useRouter();
  const { accessToken } = useAuthStore();
  const [exam, setExam] = useState<ToeicExam | null>(null);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<'listening' | 'reading'>('listening');
  const [startTime] = useState(Date.now());
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Load exam data
  useEffect(() => {
    async function fetchExam() {
      try {
        const response = await fetch(`/api/exams/toeic/${slug}/take`, {
          headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
        });
        if (response.ok) {
          const data = await response.json();
          setExam(data);
        } else {
          router.push(`/exams/toeic/${slug}`);
        }
      } catch (error) {
        console.error('Failed to load exam:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchExam();
  }, [slug, accessToken, router]);

  // Get all questions as flat list
  const allQuestions = exam
    ? [
        ...exam.listeningParts.flatMap((s) => s.questions),
        ...exam.readingParts.flatMap((s) => s.questions),
      ]
    : [];

  const currentQuestion = allQuestions[currentQuestionIndex];
  const answeredCount = Object.keys(answers).length;
  const totalQuestions = allQuestions.length;

  // Handle answer
  const handleAnswer = useCallback((questionId: string, answer: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }));
  }, []);

  // Navigation
  const goToQuestion = useCallback(
    (index: number) => {
      setCurrentQuestionIndex(index);
      // Switch tab if needed
      const listeningCount = exam?.listeningParts.flatMap((s) => s.questions).length || 0;
      setActiveTab(index < listeningCount ? 'listening' : 'reading');
    },
    [exam]
  );

  const goNext = useCallback(() => {
    if (currentQuestionIndex < allQuestions.length - 1) {
      goToQuestion(currentQuestionIndex + 1);
    }
  }, [currentQuestionIndex, allQuestions.length, goToQuestion]);

  const goPrev = useCallback(() => {
    if (currentQuestionIndex > 0) {
      goToQuestion(currentQuestionIndex - 1);
    }
  }, [currentQuestionIndex, goToQuestion]);

  // Submit exam
  const handleSubmit = useCallback(async () => {
    if (!exam || !accessToken) return;

    setSubmitting(true);
    const timeSpent = Math.floor((Date.now() - startTime) / 1000);

    try {
      const response = await fetch(`/api/exams/toeic/${exam.id}/take`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ answers, timeSpent }),
      });

      if (response.ok) {
        const result = await response.json();
        // Redirect to result page
        router.push(`/exams/toeic/result/${result.id || 'complete'}`);
      }
    } catch (error) {
      console.error('Failed to submit:', error);
    } finally {
      setSubmitting(false);
      setShowSubmitDialog(false);
    }
  }, [exam, accessToken, answers, startTime, router]);

  // Handle time up
  const handleTimeUp = useCallback(() => {
    handleSubmit();
  }, [handleSubmit]);

  if (loading) {
    return (
      <div className="min-h-screen bg-muted/30 p-6">
        <Skeleton className="h-12 w-full mb-6" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!exam) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Không thể tải đề thi</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-background border-b px-6 py-3">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div>
            <h1 className="font-semibold">{exam.title}</h1>
            <p className="text-sm text-muted-foreground">
              Đã trả lời: {answeredCount}/{totalQuestions}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <ExamTimer totalSeconds={exam.duration * 60} onTimeUp={handleTimeUp} />
            <Button
              variant="destructive"
              onClick={() => setShowSubmitDialog(true)}
              className="gap-2"
            >
              <Send className="h-4 w-4" />
              Nộp bài
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6 flex gap-6">
        {/* Main Content */}
        <div className="flex-1">
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'listening' | 'reading')}>
            <TabsList className="mb-4">
              <TabsTrigger value="listening" className="gap-2">
                <Headphones className="h-4 w-4" />
                Listening
              </TabsTrigger>
              <TabsTrigger value="reading" className="gap-2">
                <BookOpen className="h-4 w-4" />
                Reading
              </TabsTrigger>
            </TabsList>

            <TabsContent value="listening">
              {exam.listeningParts[0]?.audioUrl && (
                <AudioPlayer src={exam.listeningParts[0].audioUrl} className="mb-6" />
              )}
            </TabsContent>

            <TabsContent value="reading">{/* Reading passage if any */}</TabsContent>
          </Tabs>

          {/* Current Question */}
          {currentQuestion && (
            <QuestionCard
              questionNumber={currentQuestionIndex + 1}
              question={currentQuestion.question}
              options={(currentQuestion.options || []).map((opt, i) => ({
                label: String.fromCharCode(65 + i),
                text: opt,
              }))}
              imageUrl={currentQuestion.imageUrl}
              selectedAnswer={answers[currentQuestion.id]}
              onAnswer={(answer) => handleAnswer(currentQuestion.id, answer)}
            />
          )}

          {/* Navigation */}
          <div className="flex justify-between mt-6">
            <Button variant="outline" onClick={goPrev} disabled={currentQuestionIndex === 0}>
              <ChevronLeft className="h-4 w-4 mr-2" />
              Câu trước
            </Button>
            <Button
              variant="outline"
              onClick={goNext}
              disabled={currentQuestionIndex === allQuestions.length - 1}
            >
              Câu sau
              <ChevronRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </div>

        {/* Answer Sheet Sidebar */}
        <Card className="w-80 p-4 h-fit sticky top-24">
          <h3 className="font-semibold mb-4">Phiếu trả lời</h3>
          <div className="grid grid-cols-5 gap-2">
            {allQuestions.map((q, index) => (
              <QuestionBubble
                key={q.id}
                number={index + 1}
                isAnswered={!!answers[q.id]}
                isActive={currentQuestionIndex === index}
                onClick={() => goToQuestion(index)}
              />
            ))}
          </div>
        </Card>
      </div>

      {/* Submit Dialog */}
      <AlertDialog open={showSubmitDialog} onOpenChange={setShowSubmitDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Nộp bài?</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn đã trả lời {answeredCount}/{totalQuestions} câu.
              {answeredCount < totalQuestions && (
                <span className="text-orange-500 block mt-2">
                  Còn {totalQuestions - answeredCount} câu chưa trả lời!
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Tiếp tục làm</AlertDialogCancel>
            <AlertDialogAction onClick={handleSubmit} disabled={submitting}>
              {submitting ? 'Đang nộp...' : 'Nộp bài'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
