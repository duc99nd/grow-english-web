'use client';

import { Link } from '@/i18n/routing';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Progress,
  Skeleton,
  cn,
} from '@english-learning/ui';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  RotateCcw,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

// Interfaces matching Backend DTOs
interface QuestionResponse {
  id: string;
  question: string;
  questionVi: string | null;
  options: string[] | null;
  type: string;
  category: string;
}

interface TestResult {
  testId: string;
  score: number;
  level: string;
  levelDescription: string;
  strengths: string[];
  weaknesses: string[];
  recommendations: Array<{
    lessonId: string;
    title: string;
    reason: string;
  }>;
  completedAt: string;
}

const levelColors: Record<string, string> = {
  BEGINNER: 'bg-green-500',
  ELEMENTARY: 'bg-blue-500',
  INTERMEDIATE: 'bg-yellow-500',
  UPPER_INTERMEDIATE: 'bg-orange-500',
  ADVANCED: 'bg-red-500',
};

export default function PlacementTestPage() {
  const t = useTranslations();
  const router = useRouter();
  // const { toast } = useToast();

  // State
  const [started, setStarted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [_isGuest, _setIsGuest] = useState(false); // Track if user is guest

  const [testId, setTestId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<QuestionResponse[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);
  const [result, setResult] = useState<TestResult | null>(null);

  // Progress estimation (approximate since it's adaptive)
  const ESTIMATED_TOTAL_QUESTIONS = 15;

  // Check if guest on mount
  // In a real app we'd use a useAuth hook. For now let's check cookie existence simply or assume guest if start fails with 401 (which we removed)
  // Actually, we can check for authToken cookie via js-cookie or just document.cookie if httpOnly is false.
  // Assuming httpOnly, we can't check client side effectively without an endpoint.
  // Easier: Assume guest until we know otherwise?
  // Let's rely on the API. If /api/auth/me existed we'd call it.

  const handleStart = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch('/api/placement-test/start', {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Failed to start test');
      }

      const data = await response.json();
      setTestId(data.testId);
      setQuestions(data.questions);
      setStarted(true);
      setLoading(false);

      // Save to localStorage for recovery/claiming
      localStorage.setItem('placementTestId', data.testId);

      // Check if we are guest based on response header or data?
      // The API doesn't explicitly say. But we can assume if we didn't send auth accessToken (handled by proxy), we are guest.
      // But the proxy handles the accessToken server-side.
      // We can try to guess by checking if we have a user profile?
      // For now, let's assume we show the CTA regardless, or only if we can verify guest.
      // Let's check for a known cookie or similar.
      // Better: assume guest if local cookie 'authToken' is missing (if accessible).
      // Or just always show "Save this result to your account" which is safe for both (if logged in, it says "Already saved").
    } catch (err) {
      console.error(err);
      setError('An error occurred while starting the test. Please try again.');
      setLoading(false);
    }
  };

  const handleSelectAnswer = (answer: string) => {
    setSelectedAnswer(answer);
  };

  const handleNext = async () => {
    if (!testId || selectedAnswer === null) return;

    const currentQuestion = questions[currentQuestionIndex];
    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch(`/api/placement-test/${testId}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionId: currentQuestion.id,
          answer: selectedAnswer,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to submit answer');
      }

      const data = await response.json();
      const { completed: isCompleted, nextQuestions } = data;

      if (isCompleted) {
        // Test finished, fetch results
        await fetchResult(testId);
      } else {
        // Prepare next question
        if (nextQuestions && nextQuestions.length > 0) {
          setQuestions([...questions, ...nextQuestions]);
        }

        // Move to next question
        setCurrentQuestionIndex((prev) => prev + 1);
        setSelectedAnswer(null);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to submit answer. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const fetchResult = async (id: string) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/placement-test/${id}/result`);

      if (!response.ok) {
        throw new Error('Failed to fetch results');
      }

      const data = await response.json();
      setResult(data);
      setCompleted(true);
    } catch (err) {
      console.error(err);
      setError('Failed to load results.');
    } finally {
      setLoading(false);
    }
  };

  const handleRestart = () => {
    setStarted(false);
    setTestId(null);
    setQuestions([]);
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setCompleted(false);
    setResult(null);
    setError(null);
    localStorage.removeItem('placementTestId');
  };

  const handleSignUpAndSave = () => {
    if (!testId) return;
    // Redirect to register with return URL to claim page
    router.push(`/register?callbackUrl=/placement-test/claim/${testId}`);
  };

  // 1. Landing View
  if (!started) {
    return (
      <div className="container py-12 md:py-20">
        <div className="max-w-3xl mx-auto text-center">
          <Badge variant="secondary" className="mb-4 gap-1">
            <Target className="h-3 w-3" />
            {t('placementTest.badge')}
          </Badge>
          <h1 className="text-3xl md:text-5xl font-bold mb-6">{t('placementTest.title')}</h1>
          <p className="text-lg text-muted-foreground mb-8">{t('placementTest.description')}</p>

          <div className="grid sm:grid-cols-3 gap-4 mb-12">
            <Card>
              <CardContent className="pt-6 text-center">
                <Clock className="h-8 w-8 mx-auto mb-3 text-primary" />
                <p className="font-semibold">{t('placementTest.duration')}</p>
                <p className="text-sm text-muted-foreground">{t('placementTest.durationLabel')}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6 text-center">
                <BookOpen className="h-8 w-8 mx-auto mb-3 text-primary" />
                <p className="font-semibold">~{ESTIMATED_TOTAL_QUESTIONS}</p>
                <p className="text-sm text-muted-foreground">{t('placementTest.questionsLabel')}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6 text-center">
                <Trophy className="h-8 w-8 mx-auto mb-3 text-primary" />
                <p className="font-semibold">A1 - C2</p>
                <p className="text-sm text-muted-foreground">{t('placementTest.levels')}</p>
              </CardContent>
            </Card>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-destructive/10 text-destructive rounded-lg flex items-center justify-center gap-2">
              <AlertCircle className="h-5 w-5" />
              {error}
            </div>
          )}

          <div className="space-y-4">
            <Button size="lg" onClick={handleStart} disabled={loading} className="gap-2">
              {loading ? (
                <>Loading...</>
              ) : (
                <>
                  <Sparkles className="h-5 w-5" />
                  {t('placementTest.startButton')}
                </>
              )}
            </Button>
            <p className="text-sm text-muted-foreground">{t('placementTest.freeNote')}</p>
          </div>
        </div>
      </div>
    );
  }

  // 2. Loading Results View
  if (loading && completed) {
    return (
      <div className="container py-20 text-center">
        <div className="max-w-md mx-auto space-y-4">
          <h2 className="text-2xl font-bold">Calculating your result...</h2>
          <div className="flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
          </div>
        </div>
      </div>
    );
  }

  // 3. Results View
  if (completed && result) {
    const levelColor = levelColors[result.level] || 'bg-primary';

    return (
      <div className="container py-8 md:py-12">
        <div className="max-w-2xl mx-auto">
          <Card className="overflow-hidden">
            <div className={cn('h-2', levelColor)} />
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                <Trophy className="h-10 w-10 text-primary" />
              </div>
              <CardTitle className="text-2xl md:text-3xl">
                {t('placementTest.results.title')}
              </CardTitle>
              <CardDescription>{t('placementTest.results.congratulations')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Level Result */}
              <div className="text-center p-6 bg-muted/50 rounded-xl">
                <p className="text-sm text-muted-foreground mb-2">
                  {t('placementTest.results.yourLevel')}
                </p>
                <div className="flex items-center justify-center gap-3 mb-3">
                  <Badge className={cn('text-lg px-4 py-2', levelColor)}>
                    {result.level.replace('_', ' ')}
                  </Badge>
                </div>
                <p className="text-lg font-bold">{result.levelDescription.split(' - ')[0]}</p>
                <p className="text-muted-foreground mt-2">
                  {result.levelDescription.split(' - ')[1] || result.levelDescription}
                </p>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="p-4 rounded-xl bg-muted/50">
                  <p className="text-2xl font-bold text-primary">{result.score}%</p>
                  <p className="text-sm text-muted-foreground">Overall Score</p>
                </div>
                <div className="p-4 rounded-xl bg-muted/50">
                  {/* We might not have timeSpent from backend easily without storing start/end time in attempt,
                       but result.completedAt exists. For now, let's just show completion status or category breakdown summary if wanted.
                       Let's display number of recommended lessons instead. */}
                  <p className="text-2xl font-bold text-info">{result.recommendations.length}</p>
                  <p className="text-sm text-muted-foreground">Recommendations</p>
                </div>
              </div>

              {/* Strengths & Weaknesses */}
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" /> Strengths
                  </h3>
                  {result.strengths.length > 0 ? (
                    <ul className="space-y-1">
                      {result.strengths.map((s) => (
                        <li key={s} className="text-sm text-muted-foreground">
                          • {s}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted-foreground italic">
                      Keep practicing to build strengths!
                    </p>
                  )}
                </div>
                <div>
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Target className="h-4 w-4 text-orange-500" /> Focus Areas
                  </h3>
                  {result.weaknesses.length > 0 ? (
                    <ul className="space-y-1">
                      {result.weaknesses.map((w) => (
                        <li key={w} className="text-sm text-muted-foreground">
                          • {w}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted-foreground italic">
                      Great job! No major weak areas detected.
                    </p>
                  )}
                </div>
              </div>

              {/* Recommended Courses */}
              {result.recommendations.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3">{t('placementTest.results.recommended')}</h3>
                  <div className="space-y-2">
                    {result.recommendations.map((rec) => (
                      <Link href={`/courses/${rec.lessonId}`} key={rec.lessonId} className="block">
                        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors border border-transparent hover:border-primary/20">
                          <div className="flex items-center gap-3">
                            <Sparkles className="h-5 w-5 text-primary shrink-0" />
                            <div>
                              <p className="font-medium">{rec.title}</p>
                              <p className="text-xs text-muted-foreground">{rec.reason}</p>
                            </div>
                          </div>
                          <ArrowRight className="h-4 w-4 text-muted-foreground" />
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-col gap-3 pt-4">
                {/* Save Result CTA for Guest/Everyone to be safe */}
                <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 mb-2">
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-primary/10 rounded-full shrink-0">
                      <Target className="h-6 w-6 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold mb-1">Save your results?</h4>
                      <p className="text-sm text-muted-foreground mb-3">
                        Create an account to save your level, track progress, and get a personalized
                        learning path.
                      </p>
                      <Button
                        onClick={handleSignUpAndSave}
                        className="w-full sm:w-auto"
                        variant="default"
                      >
                        Create Account & Save Result
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <Button variant="outline" className="flex-1 gap-2" onClick={handleRestart}>
                    <RotateCcw className="h-4 w-4" />
                    {t('placementTest.results.retry')}
                  </Button>
                  <Link href="/courses" className="flex-1">
                    <Button variant="secondary" className="w-full gap-2">
                      <BookOpen className="h-4 w-4" />
                      {t('placementTest.results.viewCourses')}
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // 4. Quiz View (Active Test)
  const question = questions[currentQuestionIndex];

  if (!question) {
    return (
      <div className="container py-20 text-center">
        <Skeleton className="h-[400px] w-full max-w-2xl mx-auto rounded-xl" />
      </div>
    );
  }

  const progress = Math.min(((currentQuestionIndex + 1) / ESTIMATED_TOTAL_QUESTIONS) * 100, 100);

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30 py-8 md:py-12">
      <div className="container max-w-2xl">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <Badge variant="secondary">{t('placementTest.badge')}</Badge>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              {t('placementTest.quiz.question')} {currentQuestionIndex + 1}
            </div>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-800 rounded-md text-sm">{error}</div>
        )}

        {/* Question Card */}
        <Card className="border-2 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <CardHeader>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="outline" className="capitalize">
                {question.category.toLowerCase()}
              </Badge>
            </div>
            <CardTitle className="text-xl md:text-2xl leading-relaxed">
              {question.question}
            </CardTitle>
            {question.questionVi && (
              <p className="text-muted-foreground text-sm italic mt-1">{question.questionVi}</p>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              {question.options?.map((option, index) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => handleSelectAnswer(option)}
                  disabled={submitting}
                  className={cn(
                    'w-full p-4 rounded-xl text-left transition-all duration-200 border-2',
                    'hover:border-primary/50 hover:bg-primary/5',
                    selectedAnswer === option
                      ? 'border-primary bg-primary/10'
                      : 'border-muted-foreground/20',
                    submitting && 'opacity-50 cursor-not-allowed'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        'w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium shrink-0',
                        selectedAnswer === option
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted'
                      )}
                    >
                      {String.fromCharCode(65 + index)}
                    </span>
                    <span className="font-medium">{option}</span>
                  </div>
                </button>
              ))}
            </div>

            <div className="flex justify-end pt-4">
              <Button
                onClick={handleNext}
                disabled={selectedAnswer === null || submitting}
                className="gap-2"
              >
                {submitting ? 'Submitting...' : t('placementTest.quiz.next')}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
