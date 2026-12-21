'use client';

import { Link } from '@/i18n/routing';
import { Card, CardContent, CardHeader, CardTitle } from '@english-learning/ui';
import { BookOpen, Brain, Gamepad2, Sparkles, Swords } from 'lucide-react';
import { useTranslations } from 'next-intl';

const games = [
  {
    id: 'quiz',
    icon: Brain,
    color: 'bg-purple-500',
    href: '/games/quiz',
  },
  {
    id: 'matching',
    icon: Sparkles,
    color: 'bg-blue-500',
    href: '/games/matching',
  },
  {
    id: 'spelling',
    icon: BookOpen,
    color: 'bg-green-500',
    href: '/games/spelling',
    comingSoon: true,
  },
  {
    id: 'arena',
    icon: Swords,
    color: 'bg-red-500',
    href: '/quiz-arena',
  },
];

export default function GamesPage() {
  const t = useTranslations('games');

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 mb-4">
          <Gamepad2 className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-3xl font-bold mb-2">{t('title')}</h1>
        <p className="text-muted-foreground">{t('subtitle')}</p>
      </div>

      {/* Games Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
        {games.map((game) => {
          const Icon = game.icon;
          return (
            <Link key={game.id} href={game.comingSoon ? '#' : game.href}>
              <Card
                className={`group cursor-pointer hover:shadow-lg transition-all duration-200 hover:-translate-y-1 ${game.comingSoon ? 'opacity-60' : ''}`}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-12 h-12 rounded-xl ${game.color} flex items-center justify-center group-hover:scale-110 transition-transform`}
                    >
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-lg flex items-center gap-2">
                        {t(`${game.id}.title`)}
                        {game.comingSoon && (
                          <span className="text-xs bg-muted px-2 py-1 rounded-full font-normal">
                            Coming Soon
                          </span>
                        )}
                      </CardTitle>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{t(`${game.id}.description`)}</p>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Stats Preview */}
      <div className="mt-12 max-w-3xl mx-auto">
        <Card className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 border-purple-200/50">
          <CardContent className="py-6">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-purple-600">0</div>
                <div className="text-sm text-muted-foreground">{t('stats.gamesPlayed')}</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-pink-600">0</div>
                <div className="text-sm text-muted-foreground">{t('stats.wordsLearned')}</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-blue-600">0</div>
                <div className="text-sm text-muted-foreground">{t('stats.highScore')}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
