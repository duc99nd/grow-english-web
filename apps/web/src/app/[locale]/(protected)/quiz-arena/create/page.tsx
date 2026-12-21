'use client';

import { useQuizSocket } from '@/hooks/use-quiz-socket';
import { Link } from '@/i18n/routing';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Slider,
} from '@english-learning/ui';
import { ArrowLeft, Loader2, Settings2, Sparkles } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function CreateRoomPage() {
  const t = useTranslations('quizArena.create');
  const router = useRouter();
  const { createRoom, isConnected, isConnecting, room } = useQuizSocket();
  const [isCreating, setIsCreating] = useState(false);

  // Form state
  const [roomName, setRoomName] = useState('');
  const [questionCount, setQuestionCount] = useState(10);
  const [timePerQuestion, setTimePerQuestion] = useState(15);
  const [maxPlayers, setMaxPlayers] = useState(8);
  const [category, setCategory] = useState('all');
  const [difficulty, setDifficulty] = useState('mixed');

  // Navigate to room when created
  useEffect(() => {
    if (room && isCreating) {
      router.push(`/quiz-arena/room/${room.code}`);
    }
  }, [room, isCreating, router]);

  const handleCreate = () => {
    if (!roomName.trim() || !isConnected) return;
    setIsCreating(true);
    createRoom({
      name: roomName.trim(),
      questionCount,
      timePerQuestion,
      maxPlayers,
      category: category === 'all' ? undefined : category,
      difficulty: difficulty === 'mixed' ? undefined : difficulty,
    });
  };

  return (
    <div className="container max-w-2xl py-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Link href="/quiz-arena">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">{t('title', { fallback: 'Create Room' })}</h1>
          <p className="text-muted-foreground">
            {t('subtitle', { fallback: 'Set up your quiz game' })}
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings2 className="h-5 w-5" />
            {t('settings.title', { fallback: 'Game Settings' })}
          </CardTitle>
          <CardDescription>
            {t('settings.description', { fallback: 'Customize your quiz experience' })}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Room Name */}
          <div className="space-y-2">
            <Label htmlFor="roomName">{t('roomName.label', { fallback: 'Room Name' })}</Label>
            <Input
              id="roomName"
              placeholder={t('roomName.placeholder', { fallback: 'e.g. Vocab Battle' })}
              value={roomName}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setRoomName(e.target.value)}
              maxLength={30}
            />
          </div>

          {/* Question Count */}
          <div className="space-y-2">
            <div className="flex justify-between">
              <Label>{t('questionCount.label', { fallback: 'Questions' })}</Label>
              <span className="text-sm text-muted-foreground">{questionCount}</span>
            </div>
            <Slider
              value={[questionCount]}
              onValueChange={(v: number[]) => setQuestionCount(v[0])}
              min={5}
              max={20}
              step={1}
            />
            <p className="text-xs text-muted-foreground">
              {t('questionCount.hint', { fallback: '5-20 questions per game' })}
            </p>
          </div>

          {/* Time per Question */}
          <div className="space-y-2">
            <div className="flex justify-between">
              <Label>{t('timePerQuestion.label', { fallback: 'Time per Question' })}</Label>
              <span className="text-sm text-muted-foreground">{timePerQuestion}s</span>
            </div>
            <Slider
              value={[timePerQuestion]}
              onValueChange={(v: number[]) => setTimePerQuestion(v[0])}
              min={10}
              max={30}
              step={5}
            />
          </div>

          {/* Max Players */}
          <div className="space-y-2">
            <div className="flex justify-between">
              <Label>{t('maxPlayers.label', { fallback: 'Max Players' })}</Label>
              <span className="text-sm text-muted-foreground">{maxPlayers}</span>
            </div>
            <Slider
              value={[maxPlayers]}
              onValueChange={(v: number[]) => setMaxPlayers(v[0])}
              min={2}
              max={8}
              step={1}
            />
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label>{t('category.label', { fallback: 'Category' })}</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">
                  {t('category.all', { fallback: 'All Categories' })}
                </SelectItem>
                <SelectItem value="vocabulary">
                  {t('category.vocabulary', { fallback: 'Vocabulary' })}
                </SelectItem>
                <SelectItem value="grammar">
                  {t('category.grammar', { fallback: 'Grammar' })}
                </SelectItem>
                <SelectItem value="idioms">
                  {t('category.idioms', { fallback: 'Idioms' })}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Difficulty */}
          <div className="space-y-2">
            <Label>{t('difficulty.label', { fallback: 'Difficulty' })}</Label>
            <Select value={difficulty} onValueChange={setDifficulty}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="mixed">
                  {t('difficulty.mixed', { fallback: 'Mixed' })}
                </SelectItem>
                <SelectItem value="easy">{t('difficulty.easy', { fallback: 'Easy' })}</SelectItem>
                <SelectItem value="medium">
                  {t('difficulty.medium', { fallback: 'Medium' })}
                </SelectItem>
                <SelectItem value="hard">{t('difficulty.hard', { fallback: 'Hard' })}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Create Button */}
          <Button
            onClick={handleCreate}
            disabled={!roomName.trim() || !isConnected || isCreating}
            className="w-full h-12 text-lg"
            size="lg"
          >
            {isCreating ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                {t('creating', { fallback: 'Creating...' })}
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-5 w-5" />
                {t('button', { fallback: 'Create Room' })}
              </>
            )}
          </Button>

          {!isConnected && (
            <p className="text-center text-sm text-destructive">
              {isConnecting
                ? t('connecting', { fallback: 'Connecting to server...' })
                : t('notConnected', { fallback: 'Not connected to server' })}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
