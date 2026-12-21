import type { ListeningQuestion } from '@/types/skills';
import { Button, Label, RadioGroup, RadioGroupItem } from '@english-learning/ui';
import { useState } from 'react';
import { QuestionFeedback } from '../question-feedback';

interface ListeningQuestionProps {
  question: ListeningQuestion;
  questionNumber: number;
  onAnswer: (questionId: string, answer: string, isCorrect: boolean) => void;
  answered?: boolean;
  userAnswer?: string;
}

export function ListeningQuestionComponent({
  question,
  questionNumber,
  onAnswer,
  answered = false,
  userAnswer,
}: ListeningQuestionProps) {
  const [selectedAnswer, setSelectedAnswer] = useState(userAnswer || '');
  const [showFeedback, setShowFeedback] = useState(answered);

  const handleSubmit = () => {
    const correctAnswer = Array.isArray(question.correctAnswer)
      ? question.correctAnswer[0]
      : question.correctAnswer;
    const isCorrect = selectedAnswer === correctAnswer;
    setShowFeedback(true);
    onAnswer(question.id, selectedAnswer, isCorrect);
  };

  return (
    <div className="bg-card rounded-lg border p-6 mb-6">
      <div className="mb-4">
        <h3 className="font-semibold text-lg mb-2">
          Question {questionNumber}: {question.question}
        </h3>
        <p className="text-sm text-muted-foreground">{question.questionVi}</p>
      </div>

      {question.type === 'multiple_choice' && question.choices && (
        <RadioGroup
          value={selectedAnswer}
          onValueChange={setSelectedAnswer}
          disabled={showFeedback}
        >
          <div className="space-y-3">
            {question.choices.map((choice) => (
              <div key={choice} className="flex items-center space-x-2">
                <RadioGroupItem value={choice} id={`${question.id}-${choice}`} />
                <Label htmlFor={`${question.id}-${choice}`} className="cursor-pointer">
                  {choice}
                </Label>
              </div>
            ))}
          </div>
        </RadioGroup>
      )}

      {question.type === 'true_false' && question.choices && (
        <RadioGroup
          value={selectedAnswer}
          onValueChange={setSelectedAnswer}
          disabled={showFeedback}
        >
          <div className="space-y-3">
            {question.choices.map((choice) => (
              <div key={choice} className="flex items-center space-x-2">
                <RadioGroupItem value={choice} id={`${question.id}-${choice}`} />
                <Label htmlFor={`${question.id}-${choice}`} className="cursor-pointer">
                  {choice}
                </Label>
              </div>
            ))}
          </div>
        </RadioGroup>
      )}

      {!showFeedback && (
        <Button onClick={handleSubmit} disabled={!selectedAnswer} className="mt-4">
          Check Answer
        </Button>
      )}

      {showFeedback && (
        <QuestionFeedback
          isCorrect={
            selectedAnswer ===
            (Array.isArray(question.correctAnswer)
              ? question.correctAnswer[0]
              : question.correctAnswer)
          }
          correctAnswer={question.correctAnswer}
          explanation={question.explanation}
          explanationVi={question.explanationVi}
          userAnswer={selectedAnswer}
        />
      )}
    </div>
  );
}
