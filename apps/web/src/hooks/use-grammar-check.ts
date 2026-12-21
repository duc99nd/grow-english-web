import type { CheckTextRequest, CheckTextResponse } from '@/types/grammar';
import { useMutation } from '@tanstack/react-query';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export function useGrammarCheck() {
  return useMutation({
    mutationFn: async (request: CheckTextRequest): Promise<CheckTextResponse> => {
      const response = await fetch(`${API_URL}/api/writing/check`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        throw new Error('Failed to check text');
      }

      return response.json();
    },
  });
}
