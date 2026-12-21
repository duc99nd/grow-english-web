'use client';

import { useGrammarLesson } from '@/hooks/use-grammar';
import { Link } from '@/i18n/routing';
import { useIsAuthenticated } from '@/stores';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Skeleton,
} from '@english-learning/ui';
import { ArrowLeft, BookOpen, LogIn } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react'; // removed unused useEffect
import ReactMarkdown from 'react-markdown';
import remarkBreaks from 'remark-breaks';

function LoginRequiredDialog({
  open,
  onOpenChange,
  lessonTitle,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lessonTitle: string;
}) {
  const router = useRouter();

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          router.push('/grammar');
        }
        onOpenChange(isOpen);
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Login Required</DialogTitle>
          <DialogDescription>You need to login to access grammar lessons.</DialogDescription>
        </DialogHeader>
        <div className="p-4 bg-gradient-to-r from-primary/10 to-accent/10 rounded-lg">
          <p className="font-medium">{lessonTitle}</p>
        </div>
        <DialogFooter>
          <Link href="/grammar">
            <Button variant="outline">Go Back</Button>
          </Link>
          <Link href="/auth/login">
            <Button className="gap-2">
              <LogIn className="h-4 w-4" />
              Login
            </Button>
          </Link>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function GrammarLessonPage() {
  const params = useParams();
  const _t = useTranslations();
  const isAuthenticated = useIsAuthenticated();

  const topicSlug = params?.topicSlug as string;
  const lessonSlug = params?.lessonSlug as string;

  const [showLoginDialog, setShowLoginDialog] = useState(false);

  // Use the hook to fetch real data
  const { data: lesson, isLoading, error } = useGrammarLesson(topicSlug, lessonSlug);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-muted/30 p-6">
        <div className="container max-w-4xl mx-auto space-y-4">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-32 w-full rounded-lg" />
          <Skeleton className="h-64 w-full rounded-lg" />
        </div>
      </div>
    );
  }

  if (error || !lesson) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-muted/30 p-6 flex flex-col items-center justify-center">
        <h1 className="text-2xl font-bold mb-4">Lesson not found</h1>
        <Link href="/grammar">
          <Button>Back to Grammar</Button>
        </Link>
      </div>
    );
  }

  // Check access
  if (!lesson.free && !isAuthenticated) {
    // Ideally we show a preview or just the dialog immediately
    // But for now let's just show dialog if we can't show content.
    // Or show a partially blurred content?
    // Let's stick to the dialog approach for simplicity
    if (!showLoginDialog) setShowLoginDialog(true);
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30 pb-20">
      <div className="container py-6 max-w-4xl">
        <Link href="/grammar">
          <Button variant="ghost" className="mb-4 gap-2">
            <ArrowLeft className="h-4 w-4" /> Back to Grammar
          </Button>
        </Link>

        <div className="space-y-6">
          {/* Title Card */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <CardTitle className="text-2xl md:text-3xl">{lesson.title}</CardTitle>
                  {lesson.titleVi && <p className="text-muted-foreground">{lesson.titleVi}</p>}
                </div>
                <Badge variant={lesson.free ? 'secondary' : 'default'}>
                  {lesson.free ? 'Free' : 'Premium'}
                </Badge>
              </div>
            </CardHeader>
          </Card>

          {/* Content */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" />
                <h2 className="text-xl font-semibold">Explanation</h2>
              </div>
            </CardHeader>
            <CardContent>
              <div className="prose dark:prose-invert max-w-none">
                <ReactMarkdown remarkPlugins={[remarkBreaks]}>{lesson.explanation}</ReactMarkdown>
              </div>
            </CardContent>
          </Card>

          {lesson.practiceItems &&
            Array.isArray(lesson.practiceItems) &&
            lesson.practiceItems.length > 0 && (
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <div className="h-5 w-5 rounded-full border-2 border-primary flex items-center justify-center text-xs font-bold text-primary">
                      ?
                    </div>
                    <h2 className="text-xl font-semibold">Exercises</h2>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {lesson.practiceItems.map((item, index) => (
                      <div key={item.id} className="p-4 rounded-lg bg-muted/30 border space-y-2">
                        <div className="font-medium text-lg flex gap-2">
                          <span className="text-muted-foreground">{index + 1}.</span>
                          <div className="whitespace-pre-wrap">{item.prompt}</div>
                        </div>
                        {/* Placeholder for interaction */}
                        <div className="mt-2">
                          <div className="h-10 border rounded-md bg-background px-3 py-2 text-muted-foreground text-sm flex items-center opacity-50 cursor-not-allowed">
                            Writing practice coming soon...
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

          {/* Footer Navigation (Optional - could link to next lesson if we knew it) */}
          <div className="flex justify-between pt-6">
            {/* Placeholder for Next/Prev if we add them later */}
          </div>
        </div>
      </div>

      <LoginRequiredDialog
        open={showLoginDialog}
        onOpenChange={setShowLoginDialog}
        lessonTitle={lesson.title}
      />
    </div>
  );
}
