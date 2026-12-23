import type { TutorSession } from '@/types/tutoring';

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function hasConflict(
  candidate: TutorSession,
  bookedSessions: TutorSession[]
): TutorSession | null {
  const candStart = toMinutes(candidate.start_time);
  const candEnd = toMinutes(candidate.end_time);

  for (const booked of bookedSessions) {
    if (booked.id === candidate.id || booked.day !== candidate.day) continue;
    const bStart = toMinutes(booked.start_time);
    const bEnd = toMinutes(booked.end_time);
    if (candStart < bEnd && candEnd > bStart) {
      return booked;
    }
  }
  return null;
}
