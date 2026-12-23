import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  cancelBooking,
  checkInBooking,
  createBooking,
} from '@/services/bookingsApi';

type BookInput = { sessionId: number; studentId: string; topic: string };

export function useBookSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ sessionId, studentId, topic }: BookInput) =>
      createBooking(sessionId, studentId, topic),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['bookings'] }),
  });
}

export function useCancelBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (bookingId: number) => cancelBooking(bookingId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['bookings'] }),
  });
}

export function useCheckInBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (bookingId: number) => checkInBooking(bookingId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['bookings'] }),
  });
}
