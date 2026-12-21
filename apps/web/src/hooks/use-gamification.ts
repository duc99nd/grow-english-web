import { apiFetch } from '@/lib/api-client';
import { useQuery } from '@tanstack/react-query';

export interface GamificationStats {
  level: number;
  currentXP: number;
  nextLevelXP: number;
  progress: number; // 0-100
  streak: number;
  longestStreak: number;
  isStreakFrozen: boolean;
  seeds: number; // Virtual currency
}

async function fetchGamificationStats(): Promise<GamificationStats> {
  return apiFetch<GamificationStats>('/gamification/stats');
}

import { useAuthStore } from '@/stores/auth-store';

export function useGamificationStats() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return useQuery({
    queryKey: ['gamification-stats'],
    queryFn: fetchGamificationStats,
    enabled: isAuthenticated,
    staleTime: 1000 * 60 * 1, // 1 minute
  });
}
