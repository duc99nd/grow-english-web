import { apiFetch } from '@/lib/api-client';
import { useMutation, useQueryClient } from '@tanstack/react-query';

interface RecordProgressParams {
  entryId: string;
  isCorrect: boolean;
}

interface ProgressResponse {
  id: string;
  userId: string;
  entryId: string;
  box: number;
  nextReviewAt: string;
  lastReviewedAt: string;
  correctCount: number;
  wrongCount: number;
}

export function useRecordProgress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: RecordProgressParams) => {
      return apiFetch<ProgressResponse>('/vocabulary/progress', {
        method: 'POST',
        body: JSON.stringify(params),
        headers: {
          'Content-Type': 'application/json',
        },
      });
    },
    onSuccess: () => {
      // Invalidate vocabulary queries to refresh progress data
      queryClient.invalidateQueries({ queryKey: ['vocabulary'] });
    },
  });
}
