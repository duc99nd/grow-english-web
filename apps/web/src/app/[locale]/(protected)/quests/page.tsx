'use client';

import { SeedsDisplay } from '@/components/gamification/SeedsDisplay';
import { useClaimQuest, useQuests } from '@/hooks/use-quests';
import { Button, Card, Progress, Skeleton, useToast } from '@english-learning/ui';
import { CheckCircle2, Clock, Gift, Star, Target } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

type Period = 'DAILY' | 'WEEKLY';

function getQuestIcon(title: string) {
  const lower = title.toLowerCase();
  if (lower.includes('game') || lower.includes('play')) return Target;
  if (lower.includes('learn') || lower.includes('word')) return Star;
  if (lower.includes('streak')) return Clock;
  if (lower.includes('perfect') || lower.includes('score')) return CheckCircle2;
  return Gift;
}

export default function QuestsPage() {
  const t = useTranslations('quests');
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<Period>('DAILY');

  const { data: quests, isLoading } = useQuests(activeTab);
  const claimMutation = useClaimQuest();

  const handleClaim = async (questId: string) => {
    try {
      const result = await claimMutation.mutateAsync(questId);
      toast({
        title: t('claimed'),
        description: `+${result.rewards.seeds} Seeds, +${result.rewards.xp} XP`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: (error as Error).message,
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="container max-w-2xl mx-auto py-8 px-4">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 text-primary mb-4">
          <Target className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-bold mb-2">{t('title')}</h1>
        <p className="text-muted-foreground">{t('description')}</p>
      </div>

      {/* Tab switcher */}
      <div className="flex justify-center gap-2 mb-6">
        <Button
          variant={activeTab === 'DAILY' ? 'default' : 'outline'}
          onClick={() => setActiveTab('DAILY')}
        >
          {t('daily')}
        </Button>
        <Button
          variant={activeTab === 'WEEKLY' ? 'default' : 'outline'}
          onClick={() => setActiveTab('WEEKLY')}
        >
          {t('weekly')}
        </Button>
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="space-y-4">
          {['q-sk-1', 'q-sk-2', 'q-sk-3'].map((id) => (
            <Skeleton key={id} className="h-24 w-full rounded-xl" />
          ))}
        </div>
      )}

      {/* Quest list */}
      {!isLoading && quests && quests.length > 0 && (
        <div className="space-y-4">
          {quests.map((quest) => {
            const Icon = getQuestIcon(quest.title);
            const progress = Math.min((quest.progress / quest.target) * 100, 100);

            return (
              <Card
                key={quest.id}
                className={`p-4 ${quest.completed ? 'border-green-200 bg-green-50/50 dark:border-green-800 dark:bg-green-950/20' : ''}`}
              >
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div
                    className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                      quest.completed ? 'bg-green-100 dark:bg-green-900/50' : 'bg-primary/10'
                    }`}
                  >
                    <Icon
                      className={`w-6 h-6 ${quest.completed ? 'text-green-600 dark:text-green-400' : 'text-primary'}`}
                    />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium">{quest.title}</p>
                    <p className="text-sm text-muted-foreground mb-2">{quest.description}</p>
                    <div className="flex items-center gap-2">
                      <Progress value={progress} className="h-2 flex-1" />
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {quest.progress}/{quest.target}
                      </span>
                    </div>
                  </div>

                  {/* Reward */}
                  <div className="text-right">
                    <div className="flex items-center gap-1 justify-end mb-2">
                      <SeedsDisplay seeds={quest.seedsReward} />
                    </div>
                    {quest.completed && !quest.claimed && (
                      <Button
                        size="sm"
                        className="bg-green-600 hover:bg-green-700"
                        disabled={claimMutation.isPending}
                        onClick={() => handleClaim(quest.id)}
                      >
                        {claimMutation.isPending ? '...' : t('claim')}
                      </Button>
                    )}
                    {quest.claimed && (
                      <span className="text-xs text-green-600 dark:text-green-400 font-medium">
                        {t('claimed')} ✓
                      </span>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Empty state */}
      {!isLoading && (!quests || quests.length === 0) && (
        <div className="text-center py-12 text-muted-foreground">
          <Target className="w-12 h-12 mx-auto mb-4 opacity-20" />
          <p>{t('noQuests')}</p>
        </div>
      )}
    </div>
  );
}
