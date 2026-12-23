import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { FormField } from '@/components/FormField';
import { PrimaryButton } from '@/components/PrimaryButton';
import type { AuthStackParamList } from '@/navigation/types';
import { signIn } from '@/services/authApi';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async () => {
    if (!email.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await signIn(email.trim(), password);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.select({ ios: 'padding', default: 'height' })}
    >
      <View style={styles.box}>
        <Text style={styles.title}>TutorHub</Text>
        <Text style={styles.sub}>Sign in to book a peer tutor.</Text>

        <FormField
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="you@ustp.edu.ph"
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <FormField
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="••••••"
          secureTextEntry
          error={error || undefined}
        />

        <PrimaryButton title="Log in" onPress={handleLogin} loading={submitting} />

        <Pressable onPress={() => navigation.navigate('Register')} style={styles.link}>
          <Text style={styles.linkText}>New here? Create an account</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#F8FAFC' },
  box: { width: '100%' },
  title: { fontSize: 30, fontWeight: '800', color: '#1A1751' },
  sub: { fontSize: 14, color: '#64748B', marginTop: 4, marginBottom: 24 },
  link: { alignItems: 'center', marginTop: 18 },
  linkText: { color: '#1A1751', fontWeight: '700', fontSize: 14 },
});
