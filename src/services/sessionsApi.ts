import type { TutorSession } from '@/types/tutoring';
import { supabase } from './supabase';

export async function fetchSessions(): Promise<TutorSession[]> {
  const { data, error } = await supabase
    .from('sessions')
    .select('*')
    .order('id', { ascending: true });

  if (error) {
    throw new Error('Could not load tutoring sessions. Check your connection.');
  }
  return (data ?? []) as TutorSession[];
}
