/// <reference types="jest" />
import type { TutorSession } from '@/types/tutoring';
import { distanceM } from '@/utils/distance';
import { filterSessions } from '@/utils/filterSessions';
import { hasConflict } from '@/utils/hasConflict';

const makeSession = (over: Partial<TutorSession> = {}): TutorSession => ({
  id: 1,
  subject: 'Data Structures',
  tutor: 'Ana Cruz',
  category: 'Programming',
  description: 'Trees and graphs.',
  day: 'Mon',
  start_time: '15:00',
  end_time: '16:30',
  room: 'ICT Lab 2',
  lat: 8.4859,
  lng: 124.6565,
  seats: 5,
  color: '#2563EB',
  ...over,
});

describe('filterSessions', () => {
  const list = [
    makeSession({ id: 1, subject: 'Data Structures', tutor: 'Ana Cruz', category: 'Programming' }),
    makeSession({ id: 2, subject: 'Calculus 1', tutor: 'Miguel Santos', category: 'Math' }),
  ];

  it('filters by subject or tutor ignoring case', () => {
    expect(filterSessions(list, 'miguel', 'All')).toHaveLength(1);
    expect(filterSessions(list, 'DATA', 'All')[0].id).toBe(1);
  });

  it('combines search query with category chip', () => {
    expect(filterSessions(list, 'a', 'Math')).toHaveLength(1);
    expect(filterSessions(list, 'Data', 'Math')).toHaveLength(0);
  });
});

describe('hasConflict', () => {
  const booked = [makeSession({ id: 1, day: 'Mon', start_time: '15:00', end_time: '16:30' })];

  it('detects overlapping sessions on the same day', () => {
    const overlap = makeSession({ id: 2, day: 'Mon', start_time: '15:30', end_time: '17:00' });
    expect(hasConflict(overlap, booked)?.id).toBe(1);
  });

  it('allows touching sessions without conflict', () => {
    const touching = makeSession({ id: 3, day: 'Mon', start_time: '16:30', end_time: '18:00' });
    expect(hasConflict(touching, booked)).toBeNull();
  });

  it('allows same time on different days', () => {
    const otherDay = makeSession({ id: 4, day: 'Tue', start_time: '15:00', end_time: '16:30' });
    expect(hasConflict(otherDay, booked)).toBeNull();
  });

  it('returns null when booked list is empty', () => {
    expect(hasConflict(makeSession({ id: 2 }), [])).toBeNull();
  });
});

describe('distanceM', () => {
  it('returns 0 for identical coordinates', () => {
    expect(distanceM(8.4859, 124.6565, 8.4859, 124.6565)).toBe(0);
  });

  it('calculates distance within expected range', () => {
    const d = distanceM(8.4859, 124.6565, 8.4869, 124.6565);
    expect(d).toBeGreaterThan(100);
    expect(d).toBeLessThan(120);
  });
});
