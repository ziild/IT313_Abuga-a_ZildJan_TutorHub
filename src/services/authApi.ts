import { supabase } from './supabase';

function friendlyAuthError(message: string): string {
  const msg = message.toLowerCase();
  if (msg.includes('invalid login')) return 'Wrong email or password.';
  if (msg.includes('already registered')) return 'An account with this email already exists.';
  if (msg.includes('email not confirmed')) return 'Please verify your email before logging in.';
  if (msg.includes('network')) return 'Network error. Check your connection and try again.';
  return 'Could not complete sign-in. Please try again.';
}

export async function signIn(email: string, password: string): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    console.log('SIGN IN ERROR:', error.message);
    throw new Error(friendlyAuthError(error.message));
  }
}

export async function signUp(email: string, password: string): Promise<void> {
  const { error } = await supabase.auth.signUp({ email, password });
  if (error) {
    console.log('SIGN UP ERROR:', error.message);
    throw new Error(friendlyAuthError(error.message));
  }
}


export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error('Could not sign out. Please try again.');
}
