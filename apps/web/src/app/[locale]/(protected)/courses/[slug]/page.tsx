'use client';

import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Separator,
} from '@english-learning/ui';
import { ArrowLeft, BookOpen, CheckCircle2, Clock, Lock, Play, Star } from 'lucide-react';
import Link from 'next/link';
import { redirect, useParams } from 'next/navigation';

// Mock data - will be replaced with API call
const courseData = {
  'ielts-writing-task-2-mastery': {
    title: 'IELTS Writing Task 2 Mastery',
    description:
      'Learn to write high-scoring essays with clear structure and advanced vocabulary. This comprehensive course covers all aspects of IELTS Writing Task 2, from understanding question types to developing arguments and using sophisticated vocabulary.',
    level: 'Intermediate',
    duration: '8 weeks',
    lessonsCount: 24,
    rating: 4.8,
    enrolled: 1234,
    tags: ['IELTS', 'Writing', 'Academic'],
    instructor: 'Dr. Emma Thompson',
    lessons: [
      {
        id: 1,
        title: 'Introduction to IELTS Writing Task 2',
        duration: 15,
        completed: true,
        free: true,
      },
      { id: 2, title: 'Understanding Question Types', duration: 20, completed: true, free: true },
      { id: 3, title: 'Essay Structure Fundamentals', duration: 25, completed: false, free: false },
      { id: 4, title: 'Developing Strong Arguments', duration: 30, completed: false, free: false },
      { id: 5, title: 'Vocabulary for Band 7+', duration: 25, completed: false, free: false },
      { id: 6, title: 'Coherence and Cohesion', duration: 20, completed: false, free: false },
      { id: 7, title: 'Grammar for High Scores', duration: 30, completed: false, free: false },
      { id: 8, title: 'Practice Essay 1', duration: 45, completed: false, free: false },
    ],
    whatYouWillLearn: [
      'Write structured essays that score Band 7 or higher',
      'Develop and support arguments effectively',
      'Use advanced vocabulary naturally',
      'Apply coherence techniques for better flow',
      'Manage time efficiently during the test',
    ],
  },
};

export default function CourseDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  const course = courseData[slug as keyof typeof courseData];

  if (!course) {
    redirect('/courses');
  }

  return (
    <div className="container py-8 md:py-12">
      {/* Back Button */}
      <Link
        href="/courses"
        className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Courses
      </Link>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Header */}
          <div>
            <div className="flex flex-wrap gap-2 mb-3">
              {course.tags.map((tag) => (
                <Badge key={tag} variant="secondary">
                  {tag}
                </Badge>
              ))}
            </div>
            <h1 className="text-3xl md:text-4xl font-bold mb-4">{course.title}</h1>
            <p className="text-muted-foreground text-lg">{course.description}</p>
          </div>

          {/* Stats */}
          <div className="flex flex-wrap gap-6 text-sm">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span>{course.duration}</span>
            </div>
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-muted-foreground" />
              <span>{course.lessonsCount} lessons</span>
            </div>
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4 text-warning fill-warning" />
              <span>{course.rating} rating</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              {course.enrolled.toLocaleString()} enrolled
            </div>
          </div>

          <Separator />

          {/* What You'll Learn */}
          <div>
            <h2 className="text-xl font-semibold mb-4">What you'll learn</h2>
            <ul className="grid sm:grid-cols-2 gap-3">
              {course.whatYouWillLearn.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="h-5 w-5 text-success shrink-0 mt-0.5" />
                  <span className="text-muted-foreground">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <Separator />

          {/* Course Content */}
          <div>
            <h2 className="text-xl font-semibold mb-4">Course Content</h2>
            <div className="space-y-2">
              {course.lessons.map((lesson, index) => (
                <div
                  key={lesson.id}
                  className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium">{lesson.title}</p>
                      <p className="text-sm text-muted-foreground">{lesson.duration} min</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {lesson.completed && <CheckCircle2 className="h-5 w-5 text-success" />}
                    {lesson.free ? (
                      <Button size="sm" variant="outline" className="gap-2">
                        <Play className="h-4 w-4" /> Preview
                      </Button>
                    ) : (
                      <Lock className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <Card className="sticky top-24">
            <CardHeader>
              <div className="aspect-video bg-muted rounded-lg mb-4 flex items-center justify-center">
                <Play className="h-12 w-12 text-muted-foreground" />
              </div>
              <CardTitle className="text-2xl">Free Course</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button className="w-full" size="lg">
                Start Learning
              </Button>
              <Button variant="outline" className="w-full" size="lg">
                Add to Wishlist
              </Button>
              <Separator />
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Level</span>
                  <span className="font-medium">{course.level}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Duration</span>
                  <span className="font-medium">{course.duration}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Lessons</span>
                  <span className="font-medium">{course.lessonsCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Instructor</span>
                  <span className="font-medium">{course.instructor}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
