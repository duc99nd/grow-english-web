'use client';

import { Link, useRouter } from '@/i18n/routing';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Progress,
  cn,
} from '@english-learning/ui';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Home,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';

interface Question {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  topic: string;
}

const quizData: Record<string, Question[]> = {
  tenses: [
    {
      id: 1,
      question: 'She ___ to the gym every morning.',
      options: ['go', 'goes', 'going', 'gone'],
      correctAnswer: 1,
      explanation: "We use 'goes' because the subject 'She' is third person singular.",
      topic: 'Present Simple',
    },
    {
      id: 2,
      question: 'They ___ a movie when I called them.',
      options: ['watch', 'watched', 'were watching', 'have watched'],
      correctAnswer: 2,
      explanation:
        'Past Continuous is used for an action in progress when another action happened.',
      topic: 'Past Continuous',
    },
    {
      id: 3,
      question: 'By next year, I ___ here for 10 years.',
      options: ['will work', 'will be working', 'will have worked', 'work'],
      correctAnswer: 2,
      explanation: 'Future Perfect is used for actions completed before a specific future time.',
      topic: 'Future Perfect',
    },
    {
      id: 4,
      question: 'He ___ his homework before he went out.',
      options: ['finished', 'had finished', 'has finished', 'was finishing'],
      correctAnswer: 1,
      explanation: 'Past Perfect is used for an action completed before another past action.',
      topic: 'Past Perfect',
    },
    {
      id: 5,
      question: 'I ___ never ___ sushi before last night.',
      options: ['have / tried', 'had / tried', 'was / trying', 'did / try'],
      correctAnswer: 1,
      explanation:
        "Past Perfect with 'never' indicates an experience that hadn't happened before a past moment.",
      topic: 'Past Perfect',
    },
  ],
  articles: [
    {
      id: 1,
      question: '___ sun rises in ___ east.',
      options: ['A / an', 'The / the', 'A / the', 'The / an'],
      correctAnswer: 1,
      explanation: "'The' is used with unique things (the sun) and directions (the east).",
      topic: 'Definite Article',
    },
    {
      id: 2,
      question: 'She is ___ honest woman.',
      options: ['a', 'an', 'the', 'no article'],
      correctAnswer: 1,
      explanation: "'An' is used before words starting with a vowel sound.",
      topic: 'Indefinite Article',
    },
    {
      id: 3,
      question: 'I need ___ information about the course.',
      options: ['a', 'an', 'the', 'some'],
      correctAnswer: 3,
      explanation: "'Information' is uncountable, so we use 'some'.",
      topic: 'Articles with Uncountables',
    },
    {
      id: 4,
      question: '___ water in this bottle is very cold.',
      options: ['A', 'An', 'The', 'No article'],
      correctAnswer: 2,
      explanation: "'The' is used when referring to specific, known things.",
      topic: 'Definite Article',
    },
    {
      id: 5,
      question: 'He plays ___ piano beautifully.',
      options: ['a', 'an', 'the', 'no article'],
      correctAnswer: 2,
      explanation: "'The' is used with musical instruments.",
      topic: 'Articles with Instruments',
    },
  ],
  prepositions: [
    {
      id: 1,
      question: 'She arrived ___ the airport at 6 PM.',
      options: ['in', 'at', 'on', 'to'],
      correctAnswer: 1,
      explanation: "'At' is used with specific locations like airports.",
      topic: 'Prepositions of Place',
    },
    {
      id: 2,
      question: 'The meeting is ___ Monday morning.',
      options: ['in', 'at', 'on', 'during'],
      correctAnswer: 2,
      explanation: "'On' is used with days and specific dates.",
      topic: 'Prepositions of Time',
    },
    {
      id: 3,
      question: 'He has been working here ___ 2015.',
      options: ['for', 'since', 'from', 'during'],
      correctAnswer: 1,
      explanation: "'Since' is used with a specific point in time.",
      topic: 'Prepositions of Time',
    },
    {
      id: 4,
      question: 'The cat jumped ___ the table.',
      options: ['in', 'at', 'onto', 'into'],
      correctAnswer: 2,
      explanation: "'Onto' indicates movement to a surface.",
      topic: 'Prepositions of Movement',
    },
    {
      id: 5,
      question: 'She is very good ___ mathematics.',
      options: ['in', 'at', 'on', 'with'],
      correctAnswer: 1,
      explanation: "'Good at' is the correct collocation for skills.",
      topic: 'Preposition Collocations',
    },
  ],
  conditionals: [
    {
      id: 1,
      question: 'If it ___, we will stay home.',
      options: ['rain', 'rains', 'rained', 'will rain'],
      correctAnswer: 1,
      explanation: 'First Conditional uses Present Simple in the if-clause.',
      topic: 'First Conditional',
    },
    {
      id: 2,
      question: 'If I ___ rich, I would travel the world.',
      options: ['am', 'was/were', 'will be', 'would be'],
      correctAnswer: 1,
      explanation: 'Second Conditional uses Past Simple for hypothetical situations.',
      topic: 'Second Conditional',
    },
    {
      id: 3,
      question: 'If he had studied harder, he ___ the exam.',
      options: ['passed', 'would pass', 'would have passed', 'will pass'],
      correctAnswer: 2,
      explanation: "Third Conditional uses 'would have + past participle'.",
      topic: 'Third Conditional',
    },
    {
      id: 4,
      question: "Unless you ___ now, you'll miss the train.",
      options: ['leave', 'left', 'will leave', 'would leave'],
      correctAnswer: 0,
      explanation: "'Unless' works like 'if not' and follows First Conditional rules.",
      topic: 'First Conditional',
    },
    {
      id: 5,
      question: 'If water reaches 100°C, it ___.',
      options: ['boil', 'boils', 'will boil', 'would boil'],
      correctAnswer: 1,
      explanation: 'Zero Conditional uses Present Simple for general truths.',
      topic: 'Zero Conditional',
    },
  ],
};

const topicNames: Record<string, string> = {
  tenses: 'Verb Tenses',
  articles: 'Articles (A, An, The)',
  prepositions: 'Prepositions',
  conditionals: 'Conditionals',
};

export default function GrammarQuizPage() {
  const _t = useTranslations();
  const _router = useRouter();
  const searchParams = useSearchParams();
  const topic = searchParams.get('topic') || 'tenses';

  const questions = quizData[topic] || quizData.tenses;

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [answers, setAnswers] = useState<(number | null)[]>(new Array(questions.length).fill(null));
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [startTime] = useState(Date.now());
  const [endTime, setEndTime] = useState<number | null>(null);

  const handleSelectAnswer = (index: number) => {
    if (showResult) return;
    setSelectedAnswer(index);
  };

  const handleSubmitAnswer = () => {
    if (selectedAnswer === null) return;
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = selectedAnswer;
    setAnswers(newAnswers);
    setShowResult(true);
  };

  const handleNextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer(null);
      setShowResult(false);
    } else {
      setEndTime(Date.now());
      setQuizCompleted(true);
    }
  };

  const handlePrevQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
      setSelectedAnswer(answers[currentQuestion - 1]);
      setShowResult(answers[currentQuestion - 1] !== null);
    }
  };

  const handleRestart = () => {
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setAnswers(new Array(questions.length).fill(null));
    setQuizCompleted(false);
  };

  const calculateScore = () =>
    answers.reduce(
      (score: number, answer: number | null, index: number) =>
        score + (answer === questions[index].correctAnswer ? 1 : 0),
      0
    );
  const getTimeSpent = () => (!endTime ? 0 : Math.round((endTime - startTime) / 1000));

  const getScoreMessage = (score: number, total: number) => {
    const percentage = (score / total) * 100;
    if (percentage >= 90) return { text: 'Excellent! 🎉', color: 'text-green-500' };
    if (percentage >= 70) return { text: 'Great job! 👏', color: 'text-blue-500' };
    if (percentage >= 50) return { text: 'Good effort! 💪', color: 'text-yellow-500' };
    return { text: 'Keep practicing! 📚', color: 'text-orange-500' };
  };

  if (quizCompleted) {
    const score = calculateScore();
    const timeSpent = getTimeSpent();
    const scoreMessage = getScoreMessage(score, questions.length);

    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-muted/30 py-8 md:py-12">
        <div className="container max-w-2xl">
          <Card className="animate-scale-in border-2 overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-primary via-info to-success" />
            <CardHeader className="text-center pb-2">
              <div className="mx-auto mb-4 w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                <Trophy className="h-10 w-10 text-primary" />
              </div>
              <CardTitle className="text-2xl md:text-3xl">Quiz Complete!</CardTitle>
              <p className={cn('text-xl font-semibold mt-2', scoreMessage.color)}>
                {scoreMessage.text}
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="p-4 rounded-xl bg-muted/50">
                  <p className="text-3xl font-bold text-primary">
                    {score}/{questions.length}
                  </p>
                  <p className="text-sm text-muted-foreground">Correct</p>
                </div>
                <div className="p-4 rounded-xl bg-muted/50">
                  <p className="text-3xl font-bold text-info">
                    {Math.round((score / questions.length) * 100)}%
                  </p>
                  <p className="text-sm text-muted-foreground">Score</p>
                </div>
                <div className="p-4 rounded-xl bg-muted/50">
                  <p className="text-3xl font-bold text-success">{timeSpent}s</p>
                  <p className="text-sm text-muted-foreground">Time</p>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold text-lg">Question Review</h3>
                {questions.map((q, index) => (
                  <div
                    key={q.id}
                    className={cn(
                      'flex items-center gap-3 p-3 rounded-lg transition-all',
                      answers[index] === q.correctAnswer
                        ? 'bg-green-500/10 border border-green-500/30'
                        : 'bg-red-500/10 border border-red-500/30'
                    )}
                  >
                    {answers[index] === q.correctAnswer ? (
                      <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-500 shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        Q{index + 1}: {q.question}
                      </p>
                      <p className="text-xs text-muted-foreground">{q.topic}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <Button variant="outline" className="flex-1 gap-2" onClick={handleRestart}>
                  <RotateCcw className="h-4 w-4" />
                  Try Again
                </Button>
                <Link href="/grammar" className="flex-1">
                  <Button variant="outline" className="w-full gap-2">
                    <Home className="h-4 w-4" />
                    Back to Grammar
                  </Button>
                </Link>
                <Link
                  href={`/grammar/quiz?topic=${topic === 'tenses' ? 'articles' : 'tenses'}`}
                  className="flex-1"
                >
                  <Button variant="hero" className="w-full gap-2">
                    <Sparkles className="h-4 w-4" />
                    Next Quiz
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const question = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30 py-8 md:py-12">
      <div className="container max-w-2xl">
        {/* Header */}
        <div className="mb-6">
          <Link href="/grammar">
            <Button variant="ghost" size="sm" className="gap-2 mb-4">
              <ArrowLeft className="h-4 w-4" />
              Back to Grammar
            </Button>
          </Link>

          <div className="flex items-center justify-between mb-2">
            <Badge variant="secondary" className="text-sm">
              {topicNames[topic]}
            </Badge>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              Question {currentQuestion + 1} of {questions.length}
            </div>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Question Card */}
        <Card className="border-2">
          <CardHeader>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
              <Badge variant="outline" className="text-xs">
                {question.topic}
              </Badge>
            </div>
            <CardTitle className="text-xl md:text-2xl leading-relaxed">
              {question.question}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              {question.options.map((option, index) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => handleSelectAnswer(index)}
                  disabled={showResult}
                  className={cn(
                    'w-full p-4 rounded-xl text-left transition-all duration-200 border-2',
                    'hover:border-primary/50 hover:bg-primary/5',
                    selectedAnswer === index && !showResult && 'border-primary bg-primary/10',
                    showResult &&
                      index === question.correctAnswer &&
                      'border-green-500 bg-green-500/10',
                    showResult &&
                      selectedAnswer === index &&
                      index !== question.correctAnswer &&
                      'border-red-500 bg-red-500/10',
                    !showResult && selectedAnswer !== index && 'border-muted-foreground/20'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        'w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium shrink-0 transition-colors',
                        selectedAnswer === index &&
                          !showResult &&
                          'bg-primary text-primary-foreground',
                        showResult && index === question.correctAnswer && 'bg-green-500 text-white',
                        showResult &&
                          selectedAnswer === index &&
                          index !== question.correctAnswer &&
                          'bg-red-500 text-white',
                        !showResult && selectedAnswer !== index && 'bg-muted'
                      )}
                    >
                      {showResult && index === question.correctAnswer ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : showResult &&
                        selectedAnswer === index &&
                        index !== question.correctAnswer ? (
                        <XCircle className="h-4 w-4" />
                      ) : (
                        String.fromCharCode(65 + index)
                      )}
                    </span>
                    <span className="font-medium">{option}</span>
                  </div>
                </button>
              ))}
            </div>

            {showResult && (
              <div
                className={cn(
                  'p-4 rounded-xl',
                  selectedAnswer === question.correctAnswer
                    ? 'bg-green-500/10 border border-green-500/30'
                    : 'bg-amber-500/10 border border-amber-500/30'
                )}
              >
                <p className="text-sm font-medium mb-1">
                  {selectedAnswer === question.correctAnswer ? '✅ Correct!' : '💡 Explanation:'}
                </p>
                <p className="text-sm text-muted-foreground">{question.explanation}</p>
              </div>
            )}

            <div className="flex gap-3 pt-4">
              <Button
                variant="outline"
                onClick={handlePrevQuestion}
                disabled={currentQuestion === 0}
                className="gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Previous
              </Button>
              {!showResult ? (
                <Button
                  className="flex-1 gap-2"
                  onClick={handleSubmitAnswer}
                  disabled={selectedAnswer === null}
                >
                  Check Answer
                </Button>
              ) : (
                <Button variant="hero" className="flex-1 gap-2" onClick={handleNextQuestion}>
                  {currentQuestion === questions.length - 1 ? 'See Results' : 'Next Question'}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Progress Dots */}
        <div className="flex justify-center gap-2 mt-6">
          {questions.map((q, index) => (
            <button
              key={q.id}
              type="button"
              onClick={() => {
                if (answers[index] !== null || index <= currentQuestion) {
                  setCurrentQuestion(index);
                  setSelectedAnswer(answers[index]);
                  setShowResult(answers[index] !== null);
                }
              }}
              className={cn(
                'w-3 h-3 rounded-full transition-all duration-200',
                index === currentQuestion && 'w-6 bg-primary',
                index !== currentQuestion &&
                  answers[index] !== null &&
                  answers[index] === questions[index].correctAnswer &&
                  'bg-green-500',
                index !== currentQuestion &&
                  answers[index] !== null &&
                  answers[index] !== questions[index].correctAnswer &&
                  'bg-red-500',
                index !== currentQuestion && answers[index] === null && 'bg-muted-foreground/30'
              )}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
