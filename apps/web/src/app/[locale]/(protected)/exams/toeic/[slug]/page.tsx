'use client';

import { Link, useRouter } from '@/i18n/routing';
import { useAuthStore } from '@/stores/auth-store';
import { Badge, Button, Card, Skeleton } from '@english-learning/ui';
import { BookOpen, CheckCircle, Clock, Headphones, Play } from 'lucide-react';
import { use, useEffect, useState } from 'react';

interface ExamSection {
  id: string;
  name: string;
  skill: string;
  duration: number | null;
  order: number;
  _count: { questions: number };
}

interface ToeicTest {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  duration: number;
  level: string | null;
  instructions: string | null;
  sections: ExamSection[];
  _count: { questions: number; results: number };
}

export default function ToeicDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const [test, setTest] = useState<ToeicTest | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTest() {
      try {
        const response = await fetch(`/api/exams/toeic/${slug}`);
        if (response.ok) {
          const data = await response.json();
          setTest(data);
        }
      } catch (error) {
        console.error('Failed to fetch test:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchTest();
  }, [slug]);

  const handleStartTest = () => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    router.push(`/exams/toeic/${slug}/take`);
  };

  if (loading) {
    return (
      <div className="container max-w-4xl py-8">
        <Skeleton className="h-12 w-3/4 mb-4" />
        <Skeleton className="h-6 w-1/2 mb-8" />
        <div className="grid md:grid-cols-2 gap-6">
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
        </div>
      </div>
    );
  }

  if (!test) {
    return (
      <div className="container max-w-4xl py-8 text-center">
        <h1 className="text-2xl font-bold mb-4">Không tìm thấy đề thi</h1>
        <Link href="/exams/toeic">
          <Button>Quay lại danh sách</Button>
        </Link>
      </div>
    );
  }

  const listeningSections = test.sections.filter((s) => s.skill === 'LISTENING');
  const readingSections = test.sections.filter((s) => s.skill === 'READING');

  return (
    <div className="container max-w-4xl py-8">
      {/* Header */}
      <div className="mb-8">
        <Badge className="mb-3">{test.level || 'All Levels'}</Badge>
        <h1 className="text-3xl font-bold mb-2">{test.title}</h1>
        {test.description && <p className="text-lg text-muted-foreground">{test.description}</p>}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <Card className="p-4 text-center">
          <Clock className="h-6 w-6 mx-auto mb-2 text-primary" />
          <p className="text-2xl font-bold">{test.duration}</p>
          <p className="text-sm text-muted-foreground">phút</p>
        </Card>
        <Card className="p-4 text-center">
          <BookOpen className="h-6 w-6 mx-auto mb-2 text-primary" />
          <p className="text-2xl font-bold">{test._count.questions}</p>
          <p className="text-sm text-muted-foreground">câu hỏi</p>
        </Card>
        <Card className="p-4 text-center">
          <CheckCircle className="h-6 w-6 mx-auto mb-2 text-primary" />
          <p className="text-2xl font-bold">{test._count.results}</p>
          <p className="text-sm text-muted-foreground">lượt làm</p>
        </Card>
      </div>

      {/* Sections */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        {/* Listening */}
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Headphones className="h-5 w-5 text-blue-500" />
            <h2 className="text-lg font-semibold">Listening</h2>
          </div>
          <div className="space-y-2">
            {listeningSections.map((section) => (
              <div key={section.id} className="flex justify-between text-sm">
                <span>{section.name}</span>
                <span className="text-muted-foreground">{section._count.questions} câu</span>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t text-sm text-muted-foreground">
            Tổng: {listeningSections.reduce((acc, s) => acc + s._count.questions, 0)} câu • 45 phút
          </div>
        </Card>

        {/* Reading */}
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <BookOpen className="h-5 w-5 text-green-500" />
            <h2 className="text-lg font-semibold">Reading</h2>
          </div>
          <div className="space-y-2">
            {readingSections.map((section) => (
              <div key={section.id} className="flex justify-between text-sm">
                <span>{section.name}</span>
                <span className="text-muted-foreground">{section._count.questions} câu</span>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t text-sm text-muted-foreground">
            Tổng: {readingSections.reduce((acc, s) => acc + s._count.questions, 0)} câu • 75 phút
          </div>
        </Card>
      </div>

      {/* Instructions */}
      {test.instructions && (
        <Card className="p-6 mb-8">
          <h2 className="font-semibold mb-3">Hướng dẫn làm bài</h2>
          <div className="text-sm text-muted-foreground whitespace-pre-line">
            {test.instructions}
          </div>
        </Card>
      )}

      {/* Start Button */}
      <div className="flex justify-center">
        <Button size="lg" onClick={handleStartTest} className="gap-2">
          <Play className="h-5 w-5" />
          Bắt đầu làm bài
        </Button>
      </div>
    </div>
  );
}
