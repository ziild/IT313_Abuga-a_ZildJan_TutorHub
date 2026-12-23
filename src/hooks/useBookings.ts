import { useQuery } from '@tanstack/react-query';
import { fetchBookings } from '@/services/bookingsApi';

export function useBookings(enabled = true) {
  return useQuery({
    queryKey: ['bookings'],
    queryFn: fetchBookings,
    staleTime: 30_000,
    enabled,
  });
}
