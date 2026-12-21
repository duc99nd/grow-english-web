'use client';

import { LessonHeader } from '@/components/skills';
import { ListeningQuestionComponent } from '@/components/skills/listening/listening-question';
import { getLessonById } from '@/lib/data/skills';
import { useProgress } from '@/lib/stores/skills-store';
import { useAuthStore, useHydration } from '@/stores/auth-store';
import type { ListeningContent } from '@/types/skills';
import { Button, Card, CardContent } from '@english-learning/ui';
import { FileText, Volume2 } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

export default function ListeningLessonPage() {
  const params = useParams();
  const router = useRouter();
  const lessonId = params.lessonId as string;
  const audioRef = useRef<HTMLAudioElement>(null);
  const { isAuthenticated } = useAuthStore();
  const hydrated = useHydration();

  const lesson = getLessonById(lessonId);
  const { progress, setProgress, completeLesson } = useProgress(lessonId);

  const [answers, setAnswers] = useState<Record<string, { answer: string; isCorrect: boolean }>>(
    {}
  );
  const [showTranscript, setShowTranscript] = useState(false);

  useEffect(() => {
    if (hydrated && !isAuthenticated) {
      router.replace(`/login?redirect=/skills/listening/${lessonId}`);
    }
  }, [hydrated, isAuthenticated, router, lessonId]);

  useEffect(() => {
    if (lesson && !progress) {
      setProgress({
        skillType: 'listening',
        status: 'IN_PROGRESS',
      });
    }
  }, [lesson, progress, setProgress]);

  if (!hydrated || !isAuthenticated) {
    return null;
  }

  if (!lesson || lesson.skillType !== 'listening') {
    router.push('/skills/listening');
    return null;
  }

  const content = lesson.content as ListeningContent;
  const questions = content.questions;
  const allAnswered = Object.keys(answers).length === questions.length;
  const score = allAnswered
    ? Math.round(
        (Object.values(answers).filter((a) => a.isCorrect).length / questions.length) * 100
      )
    : 0;

  const handleAnswer = (questionId: string, answer: string, isCorrect: boolean) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: { answer, isCorrect },
    }));
  };

  const handleComplete = () => {
    const answerRecord = Object.entries(answers).reduce(
      (acc, [qId, data]) => {
        acc[qId] = data.answer;
        return acc;
      },
      {} as Record<string, string>
    );

    completeLesson(score, answerRecord);
    router.push('/skills/listening');
  };

  return (
    <div className="container max-w-4xl py-8">
      <LessonHeader lesson={lesson} />

      {/* Audio Player */}
      <Card className="mb-8">
        <CardContent className="pt-6">
          <div className="flex items-center gap-4 mb-4">
            <Volume2 className="h-6 w-6 text-primary" />
            <h2 className="font-semibold text-lg">Audio</h2>
          </div>
          <audio ref={audioRef} controls className="w-full" src={content.audioUrl}>
            <track kind="captions" srcLang="en" label="English" />
            Your browser does not support the audio element.
          </audio>

          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => setShowTranscript(!showTranscript)}
          >
            <FileText className="h-4 w-4 mr-2" />
            {showTranscript ? 'Hide' : 'Show'} Transcript
          </Button>

          {showTranscript && (
            <div className="mt-4 p-4 bg-muted rounded-lg">
              <p className="text-sm leading-relaxed">{content.transcript.text}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Questions */}
      <div className="mb-8">
        <h2 className="text-xl font-bold mb-4">
          Questions ({Object.keys(answers).length}/{questions.length} answered)
        </h2>
        {questions.map((question, index) => (
          <ListeningQuestionComponent
            key={question.id}
            question={question}
            questionNumber={index + 1}
            onAnswer={handleAnswer}
            answered={!!answers[question.id]}
            userAnswer={answers[question.id]?.answer}
          />
        ))}
      </div>

      {/* Complete Button */}
      {allAnswered && (
        <div className="bg-card border rounded-lg p-6 text-center">
          <h3 className="text-2xl font-bold mb-2">Lesson Complete!</h3>
          <p className="text-lg mb-4">
            Your score: <span className="font-bold text-primary">{score}%</span>
          </p>
          <Button size="lg" onClick={handleComplete}>
            Finish & Return to Lessons
          </Button>
        </div>
      )}
    </div>
  );
}
