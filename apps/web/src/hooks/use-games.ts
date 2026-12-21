'use client';

import { apiFetch } from '@/lib/api-client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

// Types matching backend DTOs
interface SubmitGameResultPayload {
  gameType:
    | 'MULTIPLE_CHOICE'
    | 'MATCHING'
    | 'SCRAMBLE'
    | 'SPELLING_BEE'
    | 'LISTENING'
    | 'CONTEXT_CLUES';
  score: number;
  timeSpent: number;
  accuracy?: number;
  streak?: number;
  wordCount: number;
  correctCount: number;
  wrongCount: number;
  difficulty?: string;
  setId?: string;
  categorySlug?: string;
}

interface GameResultResponse {
  gameResult: {
    id: string;
    score: number;
    accuracy: number;
  };
  rewards: {
    seeds: number;
    xp: number;
  };
}

interface LeaderboardEntry {
  rank: number;
  userId: string;
  user: { name: string | null; image: string | null };
  decayedScore: number;
  gamesPlayed: number;
}

interface UserGameStats {
  totalGames: number;
  totalScore: number;
  averageAccuracy: number;
  bestStreak: number;
  favoriteGameType: string | null;
}

type LeaderboardPeriod = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'ALL_TIME';

// Submit game result mutation
export function useSubmitGameResult() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: SubmitGameResultPayload): Promise<GameResultResponse> => {
      return apiFetch<GameResultResponse>('/games/submit', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    },
    onSuccess: () => {
      // Invalidate leaderboard and user stats
      queryClient.invalidateQueries({ queryKey: ['leaderboard'] });
      queryClient.invalidateQueries({ queryKey: ['gameStats'] });
      queryClient.invalidateQueries({ queryKey: ['user'] }); // Seeds updated
    },
  });
}

// Fetch leaderboard
export function useLeaderboard(period: LeaderboardPeriod) {
  return useQuery({
    queryKey: ['leaderboard', period],
    queryFn: async (): Promise<LeaderboardEntry[]> => {
      return apiFetch<LeaderboardEntry[]>(`/games/leaderboard/${period}`);
    },
    staleTime: 60 * 1000, // 1 minute
  });
}

// Fetch user's rank
export function useUserRank(period: LeaderboardPeriod) {
  return useQuery({
    queryKey: ['userRank', period],
    queryFn: async (): Promise<{ rank: number | null; entry: LeaderboardEntry | null }> => {
      return apiFetch(`/games/leaderboard/${period}/rank`);
    },
    staleTime: 60 * 1000,
  });
}

// Fetch user's game stats
export function useGameStats() {
  return useQuery({
    queryKey: ['gameStats'],
    queryFn: async (): Promise<UserGameStats> => {
      return apiFetch<UserGameStats>('/games/stats');
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Fetch user's game history
export function useGameHistory(limit = 10) {
  return useQuery({
    queryKey: ['gameHistory', limit],
    queryFn: async () => {
      return apiFetch(`/games/history?limit=${limit}`);
    },
    staleTime: 60 * 1000,
  });
}
