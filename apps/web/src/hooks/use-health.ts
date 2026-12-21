import { apiFetch } from '@/lib/api-client';
import { useQuery } from '@tanstack/react-query';

interface HealthResponse {
  status: string;
}

export function useHealth() {
  return useQuery({
    queryKey: ['health'],
    queryFn: () => apiFetch<HealthResponse>('/health'),
    staleTime: 30 * 1000, // 30 seconds
    retry: 2,
  });
}
