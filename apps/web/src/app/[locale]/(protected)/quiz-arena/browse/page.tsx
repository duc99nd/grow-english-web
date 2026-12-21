'use client';

import { useQuizSocket } from '@/hooks/use-quiz-socket';
import { Link } from '@/i18n/routing';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  cn,
} from '@english-learning/ui';
import { ArrowLeft, Plus, RefreshCw, Swords, Trophy, Users } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';

interface PublicRoom {
  id: string;
  code: string;
  name: string;
  hostName: string;
  playerCount: number;
  maxPlayers: number;
  questionCount: number;
  category?: string;
  difficulty?: string;
  status: 'WAITING' | 'IN_PROGRESS' | 'FINISHED';
}

export default function BrowseRoomsPage() {
  const t = useTranslations('quizArena.browse');
  const router = useRouter();
  const { isConnected, joinRoom } = useQuizSocket();
  const [rooms, setRooms] = useState<PublicRoom[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch public rooms from API
  const fetchRooms = useCallback(async () => {
    setIsLoading(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const response = await fetch(`${apiUrl}/quiz-arena/rooms`);
      const data = await response.json();

      // Map API response to our interface
      setRooms(
        data.rooms.map(
          (room: {
            id: string;
            code: string;
            name: string;
            hostId: string;
            playerCount: number;
            maxPlayers: number;
            questionCount: number;
            category?: string;
            difficulty?: string;
            status: string;
          }) => ({
            ...room,
            hostName: 'Host', // API doesn't return host name, use placeholder
          })
        )
      );
    } catch {
      // Fall back to empty list on error
      setRooms([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  const handleJoinRoom = (room: PublicRoom) => {
    joinRoom({
      code: room.code,
      nickname: 'Player', // TODO: Get from user profile
    });
    router.push(`/quiz-arena/room/${room.code}`);
  };

  const getDifficultyColor = (difficulty?: string) => {
    switch (difficulty) {
      case 'easy':
        return 'bg-green-500/20 text-green-600 border-green-500/30';
      case 'medium':
        return 'bg-yellow-500/20 text-yellow-600 border-yellow-500/30';
      case 'hard':
        return 'bg-red-500/20 text-red-600 border-red-500/30';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <div className="container max-w-4xl py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link href="/quiz-arena">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">{t('title')}</h1>
            <p className="text-muted-foreground">{t('subtitle')}</p>
          </div>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={fetchRooms} disabled={isLoading}>
            <RefreshCw className={cn('h-4 w-4 mr-2', isLoading && 'animate-spin')} />
            {t('refresh')}
          </Button>
          <Link href="/quiz-arena/create">
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />
              {t('createNew')}
            </Button>
          </Link>
        </div>
      </div>

      {/* Rooms List */}
      {rooms.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <Swords className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">{t('noRooms')}</h3>
            <p className="text-muted-foreground mb-6">{t('noRoomsDesc')}</p>
            <Link href="/quiz-arena/create">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                {t('createNew')}
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {rooms.map((room) => (
            <Card
              key={room.id}
              className="hover:border-primary/50 transition-colors cursor-pointer"
              onClick={() => handleJoinRoom(room)}
            >
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Trophy className="h-5 w-5 text-amber-500" />
                      {room.name}
                    </CardTitle>
                    <CardDescription>
                      Hosted by {room.hostName} • {room.questionCount} questions
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    {room.difficulty && (
                      <Badge variant="outline" className={getDifficultyColor(room.difficulty)}>
                        {room.difficulty}
                      </Badge>
                    )}
                    {room.category && <Badge variant="secondary">{room.category}</Badge>}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      <span>
                        {room.playerCount}/{room.maxPlayers} {t('players')}
                      </span>
                    </div>
                    <span className="font-mono text-xs bg-muted px-2 py-1 rounded">
                      {room.code}
                    </span>
                  </div>
                  <Button
                    size="sm"
                    disabled={
                      !isConnected ||
                      room.playerCount >= room.maxPlayers ||
                      room.status !== 'WAITING'
                    }
                    onClick={(e) => {
                      e.stopPropagation();
                      handleJoinRoom(room);
                    }}
                  >
                    {room.playerCount >= room.maxPlayers
                      ? 'Full'
                      : room.status !== 'WAITING'
                        ? 'In Progress'
                        : t('join')}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Connection Status */}
      {!isConnected && (
        <p className="text-center text-destructive text-sm mt-4">
          ⚠️ Not connected to server. Some features may be unavailable.
        </p>
      )}
    </div>
  );
}
