'use client';

import type { SkillLesson, UserSkillProgress } from '@/types/skills';
import { Badge, Button, Card, CardContent, CardHeader, Progress } from '@english-learning/ui';
import { motion } from 'framer-motion';
import { CheckCircle2, Clock, Play } from 'lucide-react';
import Link from 'next/link';

interface LessonCardProps {
  lesson: SkillLesson;
  progress?: UserSkillProgress;
}

const levelColors = {
  BEGINNER: 'bg-green-500',
  INTERMEDIATE: 'bg-yellow-500',
  ADVANCED: 'bg-red-500',
};

export function LessonCard({ lesson, progress }: LessonCardProps) {
  const isCompleted = progress?.status === 'COMPLETED';
  const isInProgress = progress?.status === 'IN_PROGRESS';

  return (
    <Link href={`/skills/${lesson.skillType}/${lesson.id}`}>
      <motion.div
        whileHover={{ scale: 1.02, y: -4 }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 400, damping: 17 }}
        className="h-full"
      >
        <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer">
          <CardHeader>
            <div className="flex items-start justify-between mb-2">
              <Badge variant="secondary" className={`${levelColors[lesson.level]} text-white`}>
                {lesson.level}
              </Badge>
              {isCompleted && <CheckCircle2 className="h-5 w-5 text-green-500" />}
            </div>
            <h3 className="font-semibold text-lg line-clamp-2">{lesson.title}</h3>
            <p className="text-sm text-muted-foreground line-clamp-1">{lesson.titleVi}</p>
          </CardHeader>
          <CardContent>
            {lesson.description && (
              <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                {lesson.description}
              </p>
            )}

            <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {lesson.duration} min
              </div>
            </div>

            {lesson.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-4">
                {lesson.tags.slice(0, 3).map((tag) => (
                  <Badge key={tag} variant="outline" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}

            {progress && (
              <div className="mb-4">
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-muted-foreground">Progress</span>
                  <span className="font-medium">
                    {progress.score ? `${progress.score}%` : '0%'}
                  </span>
                </div>
                <Progress value={progress.score || 0} className="h-2" />
              </div>
            )}

            <Button className="w-full gap-2" variant={isCompleted ? 'outline' : 'default'}>
              <Play className="h-4 w-4" />
              {isCompleted ? 'Review' : isInProgress ? 'Continue' : 'Start Learning'}
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    </Link>
  );
}
