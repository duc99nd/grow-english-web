'use client';

import { FillBlankExercise } from './FillBlankExercise';
import { QuizExercise } from './QuizExercise';

interface Exercise {
  id: string;
  type: string;
  question: string;
  instructions?: string;
  options?: string[];
  points: number;
}

interface ExerciseContainerProps {
  exercises: Exercise[];
  onSubmit: (
    exerciseId: string,
    answer: string | string[]
  ) => Promise<{
    isCorrect: boolean;
    correctAnswer: string;
    explanation?: string;
    earnedXP: number;
  }>;
  onComplete?: (results: { total: number; correct: number; xp: number }) => void;
}

export function ExerciseContainer({
  exercises,
  onSubmit,
  onComplete: _onComplete,
}: ExerciseContainerProps) {
  const handleExerciseSubmit = async (exerciseId: string, answer: string | string[]) => {
    return onSubmit(exerciseId, answer);
  };

  return (
    <div className="space-y-6">
      {exercises.map((exercise, index) => (
        <div key={exercise.id}>
          <div className="text-sm text-muted-foreground mb-2">
            Câu {index + 1}/{exercises.length}
          </div>

          {exercise.type === 'QUIZ' && exercise.options && (
            <QuizExercise
              question={exercise.question}
              options={exercise.options}
              instructions={exercise.instructions}
              onSubmit={(answer) => handleExerciseSubmit(exercise.id, answer)}
            />
          )}

          {exercise.type === 'FILL_IN_BLANK' && (
            <FillBlankExercise
              question={exercise.question}
              instructions={exercise.instructions}
              onSubmit={(answer) => handleExerciseSubmit(exercise.id, answer)}
            />
          )}

          {exercise.type === 'TRUE_FALSE' && (
            <QuizExercise
              question={exercise.question}
              options={['True', 'False']}
              instructions={exercise.instructions}
              onSubmit={(answer) => handleExerciseSubmit(exercise.id, answer)}
            />
          )}
        </div>
      ))}
    </div>
  );
}

export { FillBlankExercise } from './FillBlankExercise';
export { QuizExercise } from './QuizExercise';
