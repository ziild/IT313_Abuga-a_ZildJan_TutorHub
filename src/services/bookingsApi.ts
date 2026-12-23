import type { Booking } from '@/types/tutoring';
import { supabase } from './supabase';

// No user_id filter here: Supabase RLS returns only auth.uid()'s rows (F17)
export async function fetchBookings(): Promise<Booking[]> {
  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error('Could not load your bookings.');
  }
  return (data ?? []) as Booking[];
}

export async function createBooking(
  sessionId: number,
  studentId: string,
  topic: string
): Promise<Booking> {
  const { data, error } = await supabase
    .from('bookings')
    .insert({ session_id: sessionId, student_id: studentId, topic })
    .select()
    .single();

  if (error) {
    if (error.code === '23505') {
      throw new Error('You have already booked this session.');
    }
    throw new Error('Could not save your booking. Please try again.');
  }
  return data as Booking;
}

export async function cancelBooking(bookingId: number): Promise<void> {
  const { error } = await supabase.from('bookings').delete().eq('id', bookingId);
  if (error) throw new Error('Could not cancel booking.');
}

export async function checkInBooking(bookingId: number): Promise<void> {
  const { error } = await supabase
    .from('bookings')
    .update({ checked_in: true })
    .eq('id', bookingId);

  if (error) throw new Error('Could not complete check-in.');
}
