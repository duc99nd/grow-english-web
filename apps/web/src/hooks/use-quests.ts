'use client';

import { apiFetch } from '@/lib/api-client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

// Types
type QuestPeriod = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'SPECIAL';

interface Quest {
  id: string;
  type: QuestPeriod;
  title: string;
  titleVi: string | null;
  description: string;
  descriptionVi: string | null;
  icon: string | null;
  seedsReward: number;
  xpReward: number;
  target: number;
  progress: number;
  completed: boolean;
  claimed: boolean;
  periodEnd: string;
}

interface ClaimResult {
  success: boolean;
  rewards: {
    seeds: number;
    xp: number;
  };
}

// Get quests for a period with user progress
export function useQuests(period: QuestPeriod) {
  return useQuery({
    queryKey: ['quests', period],
    queryFn: async (): Promise<Quest[]> => {
      return apiFetch<Quest[]>(`/quests/${period}`);
    },
    staleTime: 60 * 1000, // 1 minute
  });
}

// Claim quest reward
export function useClaimQuest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (questId: string): Promise<ClaimResult> => {
      return apiFetch<ClaimResult>(`/quests/${questId}/claim`, {
        method: 'POST',
      });
    },
    onSuccess: () => {
      // Invalidate quests and user data
      queryClient.invalidateQueries({ queryKey: ['quests'] });
      queryClient.invalidateQueries({ queryKey: ['user'] });
      queryClient.invalidateQueries({ queryKey: ['gamificationStats'] });
    },
  });
}
