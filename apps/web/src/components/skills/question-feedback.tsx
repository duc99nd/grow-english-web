import { Alert, AlertDescription, AlertTitle } from '@english-learning/ui';
import { CheckCircle2, XCircle } from 'lucide-react';

interface QuestionFeedbackProps {
  isCorrect: boolean;
  correctAnswer: string | string[];
  explanation?: string;
  explanationVi?: string;
  userAnswer?: string;
}

export function QuestionFeedback({
  isCorrect,
  correctAnswer,
  explanation,
  explanationVi,
  userAnswer,
}: QuestionFeedbackProps) {
  return (
    <Alert variant={isCorrect ? 'default' : 'destructive'} className="mt-4">
      <div className="flex items-start gap-3">
        {isCorrect ? (
          <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5" />
        ) : (
          <XCircle className="h-5 w-5 text-destructive mt-0.5" />
        )}
        <div className="flex-1">
          <AlertTitle className="mb-2">
            {isCorrect ? 'Correct! Well done!' : 'Not quite right'}
          </AlertTitle>
          <AlertDescription className="space-y-2">
            {!isCorrect && userAnswer && (
              <p className="text-sm">
                Your answer: <span className="font-medium">{userAnswer}</span>
              </p>
            )}
            <p className="text-sm">
              Correct answer:{' '}
              <span className="font-medium">
                {Array.isArray(correctAnswer) ? correctAnswer.join(', ') : correctAnswer}
              </span>
            </p>
            {explanation && (
              <div className="text-sm mt-3 pt-3 border-t">
                <p className="font-medium mb-1">Explanation:</p>
                <p className="text-muted-foreground">{explanation}</p>
                {explanationVi && (
                  <p className="text-muted-foreground italic mt-1">({explanationVi})</p>
                )}
              </div>
            )}
          </AlertDescription>
        </div>
      </div>
    </Alert>
  );
}
