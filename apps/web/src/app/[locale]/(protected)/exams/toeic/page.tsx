'use client';

import { Link } from '@/i18n/routing';
import { Badge, Button, Card, Skeleton } from '@english-learning/ui';
import { BookOpen, Clock, Users } from 'lucide-react';
import { useEffect, useState } from 'react';

interface ToeicTest {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  duration: number;
  level: string | null;
  thumbnail: string | null;
  _count: {
    sections: number;
    questions: number;
    results: number;
  };
}

export default function ToeicListPage() {
  const [tests, setTests] = useState<ToeicTest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTests() {
      try {
        const response = await fetch('/api/exams/toeic');
        if (response.ok) {
          const data = await response.json();
          setTests(data);
        }
      } catch (error) {
        console.error('Failed to fetch TOEIC tests:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchTests();
  }, []);

  if (loading) {
    return (
      <div className="container max-w-6xl py-8">
        <div className="mb-8">
          <Skeleton className="h-10 w-64 mb-2" />
          <Skeleton className="h-5 w-96" />
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-72 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-6xl py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">TOEIC Practice Tests</h1>
        <p className="text-muted-foreground">
          Luyện thi TOEIC với đề thi thử theo cấu trúc chuẩn ETS
        </p>
      </div>

      {/* Tests Grid */}
      {tests.length === 0 ? (
        <Card className="p-12 text-center">
          <BookOpen className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-lg font-semibold mb-2">Chưa có đề thi</h3>
          <p className="text-muted-foreground">Đề thi TOEIC sẽ sớm được cập nhật</p>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tests.map((test) => (
            <Card key={test.id} className="overflow-hidden hover:shadow-lg transition-shadow">
              {/* Thumbnail */}
              <div className="aspect-video bg-gradient-to-br from-blue-500 to-purple-600 relative">
                {test.thumbnail ? (
                  <img
                    src={test.thumbnail}
                    alt={test.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <BookOpen className="h-16 w-16 text-white/50" />
                  </div>
                )}
                <Badge className="absolute top-3 right-3">{test.level || 'All Levels'}</Badge>
              </div>

              {/* Content */}
              <div className="p-5">
                <h3 className="font-semibold text-lg mb-2 line-clamp-2">{test.title}</h3>
                {test.description && (
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                    {test.description}
                  </p>
                )}

                {/* Stats */}
                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                  <span className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {test.duration} phút
                  </span>
                  <span className="flex items-center gap-1">
                    <BookOpen className="h-4 w-4" />
                    {test._count.questions} câu
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    {test._count.results}
                  </span>
                </div>

                {/* Actions */}
                <Link href={`/exams/toeic/${test.slug}`}>
                  <Button className="w-full">Xem chi tiết</Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
