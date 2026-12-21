'use client';

import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Progress,
  Slider,
  useToast,
} from '@english-learning/ui';
import { Check, Headphones, Pause, Play, RotateCcw, Volume2, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useState } from 'react';

// Sample listening exercises (in production, fetch from API)
const SAMPLE_EXERCISES = [
  {
    id: '1',
    transcript: 'Hello, how are you today?',
    level: 'A1',
  },
  {
    id: '2',
    transcript: 'The weather is beautiful this morning.',
    level: 'A1',
  },
  {
    id: '3',
    transcript: 'I would like to order a cup of coffee, please.',
    level: 'A2',
  },
];

export default function ListeningPage() {
  const t = useTranslations('listening');
  const { toast } = useToast();

  const [currentExercise, setCurrentExercise] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [volume, setVolume] = useState(0.8);
  const [userInput, setUserInput] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [progress, setProgress] = useState(0);
  const [playCount, setPlayCount] = useState(0);

  const exercise = SAMPLE_EXERCISES[currentExercise];

  const togglePlay = useCallback(() => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    if (!isPlaying) {
      const phrase = new SpeechSynthesisUtterance(exercise.transcript);
      phrase.lang = 'en-US';
      phrase.volume = volume;
      phrase.rate = playbackSpeed;
      phrase.onend = () => {
        setIsPlaying(false);
        setProgress(100);
      };
      phrase.onerror = () => setIsPlaying(false);
      setProgress(0);
      setIsPlaying(true);
      setPlayCount((c) => c + 1);
      window.speechSynthesis.speak(phrase);
    } else {
      setIsPlaying(false);
    }
  }, [exercise.transcript, isPlaying, volume, playbackSpeed]);

  const resetAudio = useCallback(() => {
    window.speechSynthesis?.cancel();
    setIsPlaying(false);
    setProgress(0);
  }, []);

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  const checkAnswer = useCallback(() => {
    const normalized = (str: string) =>
      str
        .toLowerCase()
        .trim()
        .replace(/[.,!?]/g, '');
    const correct = normalized(userInput) === normalized(exercise.transcript);
    setIsCorrect(correct);
    setShowResult(true);

    if (correct) {
      toast({
        title: t('correct'),
        description: t('greatJob'),
      });
    }
  }, [userInput, exercise.transcript, toast, t]);

  const nextExercise = useCallback(() => {
    setCurrentExercise((c) => (c + 1) % SAMPLE_EXERCISES.length);
    setUserInput('');
    setShowResult(false);
    setPlayCount(0);
    resetAudio();
  }, [resetAudio]);

  return (
    <div className="container max-w-3xl mx-auto py-8 px-4">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-500/10 text-blue-500 mb-4">
          <Headphones className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-bold mb-2">{t('title')}</h1>
        <p className="text-muted-foreground">{t('description')}</p>
      </div>

      {/* Progress indicator */}
      <div className="flex items-center gap-2 mb-6">
        <span className="text-sm text-muted-foreground">
          {t('exercise')} {currentExercise + 1}/{SAMPLE_EXERCISES.length}
        </span>
        <Progress
          value={((currentExercise + 1) / SAMPLE_EXERCISES.length) * 100}
          className="h-2 flex-1"
        />
        <span className="text-xs bg-primary/10 px-2 py-1 rounded">{exercise.level}</span>
      </div>

      {/* Audio Player Card */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-lg">{t('listenCarefully')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Playback controls */}
          <div className="flex items-center justify-center gap-4">
            <Button variant="outline" size="icon" onClick={resetAudio}>
              <RotateCcw className="h-4 w-4" />
            </Button>
            <Button size="lg" className="h-16 w-16 rounded-full" onClick={togglePlay}>
              {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6 ml-1" />}
            </Button>
            <div className="text-sm text-muted-foreground w-16">
              {playCount > 0 && `×${playCount}`}
            </div>
          </div>

          {/* Progress bar */}
          <div className="space-y-2">
            <Progress value={progress} className="h-2" />
          </div>

          {/* Speed and Volume controls */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <span className="text-sm font-medium">
                {t('speed')}: {playbackSpeed}x
              </span>
              <Slider
                value={[playbackSpeed]}
                onValueChange={([v]) => setPlaybackSpeed(v)}
                min={0.5}
                max={1.5}
                step={0.25}
                className="w-full"
                aria-label={t('speed')}
              />
            </div>
            <div className="space-y-2">
              <span className="text-sm font-medium flex items-center gap-1">
                <Volume2 className="h-4 w-4" /> {Math.round(volume * 100)}%
              </span>
              <Slider
                value={[volume]}
                onValueChange={([v]) => setVolume(v)}
                min={0}
                max={1}
                step={0.1}
                className="w-full"
                aria-label="Volume"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Dictation Input */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-lg">{t('writeWhatYouHear')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            placeholder={t('typeHere')}
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            disabled={showResult}
            className="text-lg py-6"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !showResult) {
                checkAnswer();
              }
            }}
          />

          {/* Result display */}
          {showResult && (
            <div
              className={`p-4 rounded-lg ${
                isCorrect
                  ? 'bg-green-100 dark:bg-green-900/30 border border-green-300 dark:border-green-700'
                  : 'bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-700'
              }`}
            >
              <div className="flex items-center gap-2 mb-2">
                {isCorrect ? (
                  <Check className="h-5 w-5 text-green-600" />
                ) : (
                  <X className="h-5 w-5 text-red-600" />
                )}
                <span
                  className={`font-medium ${isCorrect ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}
                >
                  {isCorrect ? t('correct') : t('incorrect')}
                </span>
              </div>
              {!isCorrect && (
                <p className="text-sm">
                  <span className="text-muted-foreground">{t('correctAnswer')}: </span>
                  <span className="font-medium">{exercise.transcript}</span>
                </p>
              )}
            </div>
          )}

          {/* Action buttons */}
          <div className="flex gap-2">
            {!showResult ? (
              <Button onClick={checkAnswer} className="flex-1" disabled={!userInput.trim()}>
                {t('checkAnswer')}
              </Button>
            ) : (
              <Button onClick={nextExercise} className="flex-1">
                {t('nextExercise')}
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
