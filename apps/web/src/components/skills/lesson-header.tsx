import type { SkillLesson } from '@/types/skills';
import { Badge, Button } from '@english-learning/ui';
import { ArrowLeft, Clock } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface LessonHeaderProps {
  lesson: SkillLesson;
}

const levelColors = {
  BEGINNER: 'bg-green-500 text-white',
  INTERMEDIATE: 'bg-yellow-500 text-white',
  ADVANCED: 'bg-red-500 text-white',
};

export function LessonHeader({ lesson }: LessonHeaderProps) {
  const router = useRouter();

  return (
    <div className="mb-6">
      <Button variant="ghost" size="sm" className="mb-4" onClick={() => router.back()}>
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back
      </Button>

      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Badge className={levelColors[lesson.level]}>{lesson.level}</Badge>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              {lesson.duration} min
            </div>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold mb-2">{lesson.title}</h1>
          <p className="text-muted-foreground">{lesson.titleVi}</p>
          {lesson.description && <p className="text-muted-foreground mt-2">{lesson.description}</p>}
        </div>
      </div>
    </div>
  );
}
