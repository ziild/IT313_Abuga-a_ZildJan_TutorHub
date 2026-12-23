import { useQuery } from '@tanstack/react-query';
import { fetchSessions } from '@/services/sessionsApi';

export function useSessions() {
  return useQuery({
    queryKey: ['sessions'],
    queryFn: fetchSessions,
    staleTime: 60_000,
  });
}
