import type { FilterCategory, TutorSession } from '@/types/tutoring';

export function filterSessions(
  sessions: TutorSession[],
  query: string,
  category: FilterCategory
): TutorSession[] {
  const q = query.trim().toLowerCase();
  return sessions.filter((s) => {
    const matchesCat = category === 'All' || s.category === category;
    const matchesQuery =
      !q ||
      s.subject.toLowerCase().includes(q) ||
      s.tutor.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });
}

export function formatTime12h(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${hour12}:${mStr} ${period}`;
}
