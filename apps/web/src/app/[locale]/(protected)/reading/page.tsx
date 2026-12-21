'use client';

import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Label,
  Progress,
  RadioGroup,
  RadioGroupItem,
  useToast,
} from '@english-learning/ui';
import { Book, Check, ChevronRight, Clock, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCallback, useState } from 'react';

// Sample reading exercises (in production, fetch from API)
const SAMPLE_ARTICLES = [
  {
    id: '1',
    level: 'A1',
    readingTime: 2,
    title: 'My Daily Routine',
    content: `I wake up at 7 o'clock every morning. First, I take a shower and brush my teeth. Then I have breakfast with my family. I usually eat bread and drink orange juice.

After breakfast, I go to school by bus. My school starts at 8:30. I study English, Math, and Science. My favorite subject is English because I like learning new words.

I come home at 3 o'clock. I do my homework and then play with my friends. I go to bed at 9 o'clock.`,
    wordCount: 85,
    questions: [
      {
        id: 'q1',
        question: 'What time does the person wake up?',
        options: ["6 o'clock", "7 o'clock", "8 o'clock", "9 o'clock"],
        correctAnswer: 1,
      },
      {
        id: 'q2',
        question: 'What does the person do first in the morning?',
        options: ['Eat breakfast', 'Take a shower', 'Go to school', 'Do homework'],
        correctAnswer: 1,
      },
      {
        id: 'q3',
        question: 'How does the person go to school?',
        options: ['By car', 'By bike', 'By bus', 'On foot'],
        correctAnswer: 2,
      },
    ],
  },
  {
    id: '2',
    level: 'A2',
    readingTime: 3,
    title: 'A Trip to the Beach',
    content: `Last weekend, my family went to the beach. We left home early in the morning because we didn't want to miss the sunrise. The drive took about two hours.

When we arrived, the beach was almost empty. We found a nice spot near the water and set up our umbrella. My sister and I built a big sandcastle while our parents relaxed under the umbrella.

After lunch, we went swimming in the sea. The water was warm and the waves were perfect for playing. We stayed until sunset and then drove home. It was a wonderful day!`,
    wordCount: 105,
    questions: [
      {
        id: 'q1',
        question: 'Why did the family leave home early?',
        options: [
          'To avoid traffic',
          'To see the sunrise',
          'To get a parking spot',
          'The beach closes early',
        ],
        correctAnswer: 1,
      },
      {
        id: 'q2',
        question: 'What did the children do after arriving?',
        options: ['Went swimming', 'Ate lunch', 'Built a sandcastle', 'Took photos'],
        correctAnswer: 2,
      },
      {
        id: 'q3',
        question: 'How was the water?',
        options: ['Cold', 'Warm', 'Hot', 'Freezing'],
        correctAnswer: 1,
      },
    ],
  },
];

export default function ReadingPage() {
  const t = useTranslations('reading');
  const { toast } = useToast();

  const [currentArticle, setCurrentArticle] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);

  const article = SAMPLE_ARTICLES[currentArticle];

  const handleAnswerChange = useCallback((questionId: string, answerIndex: number) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: answerIndex,
    }));
  }, []);

  const checkAnswers = useCallback(() => {
    let correct = 0;
    for (const question of article.questions) {
      if (answers[question.id] === question.correctAnswer) {
        correct++;
      }
    }
    setScore(correct);
    setShowResults(true);

    if (correct === article.questions.length) {
      toast({
        title: t('correct'),
        description: `${correct}/${article.questions.length} correct!`,
      });
    }
  }, [answers, article.questions, toast, t]);

  const nextArticle = useCallback(() => {
    setCurrentArticle((c) => (c + 1) % SAMPLE_ARTICLES.length);
    setAnswers({});
    setShowResults(false);
    setScore(0);
  }, []);

  const allAnswered = article.questions.every((q) => answers[q.id] !== undefined);

  return (
    <div className="container max-w-3xl mx-auto py-8 px-4">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-500 mb-4">
          <Book className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-bold mb-2">{t('title')}</h1>
        <p className="text-muted-foreground">{t('description')}</p>
      </div>

      {/* Progress indicator */}
      <div className="flex items-center gap-2 mb-6">
        <span className="text-sm text-muted-foreground">
          {t('article')} {currentArticle + 1}/{SAMPLE_ARTICLES.length}
        </span>
        <Progress
          value={((currentArticle + 1) / SAMPLE_ARTICLES.length) * 100}
          className="h-2 flex-1"
        />
        <span className="text-xs bg-primary/10 px-2 py-1 rounded">{article.level}</span>
      </div>

      {/* Article Card */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl">{article.title}</CardTitle>
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {article.readingTime} {t('minutes')}
              </span>
              <span>
                {article.wordCount} {t('wordsCount')}
              </span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="prose prose-sm dark:prose-invert max-w-none">
            {article.content.split('\n\n').map((paragraph) => (
              <p key={paragraph.slice(0, 50)} className="mb-4 leading-relaxed">
                {paragraph}
              </p>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Questions Card */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-lg">{t('questions')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {article.questions.map((question, qIndex) => {
            const isCorrect = showResults && answers[question.id] === question.correctAnswer;
            const isIncorrect =
              showResults &&
              answers[question.id] !== question.correctAnswer &&
              answers[question.id] !== undefined;

            return (
              <div key={question.id} className="space-y-3">
                <div className="flex items-start gap-2">
                  <span className="font-medium text-primary">{qIndex + 1}.</span>
                  <span className="font-medium">{question.question}</span>
                  {showResults &&
                    (isCorrect ? (
                      <Check className="h-5 w-5 text-green-500 ml-auto" />
                    ) : isIncorrect ? (
                      <X className="h-5 w-5 text-red-500 ml-auto" />
                    ) : null)}
                </div>
                <RadioGroup
                  value={answers[question.id]?.toString()}
                  onValueChange={(value) => handleAnswerChange(question.id, Number.parseInt(value))}
                  disabled={showResults}
                  className="grid grid-cols-1 gap-2"
                >
                  {question.options.map((option, oIndex) => {
                    const isThisCorrect = showResults && oIndex === question.correctAnswer;
                    const isThisSelected = answers[question.id] === oIndex;
                    const isThisWrong =
                      showResults && isThisSelected && oIndex !== question.correctAnswer;

                    return (
                      <div
                        key={`${question.id}-${oIndex}`}
                        className={`flex items-center space-x-2 p-3 rounded-lg border transition-colors ${
                          isThisCorrect
                            ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                            : isThisWrong
                              ? 'border-red-500 bg-red-50 dark:bg-red-900/20'
                              : isThisSelected
                                ? 'border-primary bg-primary/5'
                                : 'border-muted hover:bg-muted/50'
                        }`}
                      >
                        <RadioGroupItem value={oIndex.toString()} id={`${question.id}-${oIndex}`} />
                        <Label
                          htmlFor={`${question.id}-${oIndex}`}
                          className="flex-1 cursor-pointer"
                        >
                          {option}
                        </Label>
                      </div>
                    );
                  })}
                </RadioGroup>
              </div>
            );
          })}

          {/* Results */}
          {showResults && (
            <div
              className={`p-4 rounded-lg ${score === article.questions.length ? 'bg-green-100 dark:bg-green-900/30' : 'bg-amber-100 dark:bg-amber-900/30'}`}
            >
              <p className="font-medium">
                {t('score')}: {score}/{article.questions.length} (
                {Math.round((score / article.questions.length) * 100)}%)
              </p>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex gap-2">
            {!showResults ? (
              <Button onClick={checkAnswers} className="flex-1" disabled={!allAnswered}>
                {t('checkAnswers')}
              </Button>
            ) : (
              <Button onClick={nextArticle} className="flex-1">
                {t('nextArticle')} <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Tips */}
      <div className="text-center text-sm text-muted-foreground">
        <p>💡 {t('tip')}</p>
      </div>
    </div>
  );
}
