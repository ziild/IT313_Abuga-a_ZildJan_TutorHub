import React, { useLayoutEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { FormField } from '@/components/FormField';
import { PrimaryButton } from '@/components/PrimaryButton';
import { StatusView } from '@/components/StatusView';
import { useBookings } from '@/hooks/useBookings';
import { useBookSession } from '@/hooks/useBookSession';
import { useSessions } from '@/hooks/useSessions';
import type { AppStackParamList } from '@/navigation/types';
import { formatTime12h } from '@/utils/filterSessions';
import { hasConflict } from '@/utils/hasConflict';

type Props = NativeStackScreenProps<AppStackParamList, 'BookSession'>;

export function BookSessionScreen({ route, navigation }: Props) {
  const { sessionId } = route.params;
  const { data: sessions = [] } = useSessions();
  const { data: bookings = [] } = useBookings();
  const bookMut = useBookSession();

  const [studentId, setStudentId] = useState('');
  const [topic, setTopic] = useState('');
  const [idError, setIdError] = useState('');
  const [topicError, setTopicError] = useState('');
  const [submitError, setSubmitError] = useState('');

  const session = sessions.find((s) => s.id === sessionId);

  const conflict = useMemo(() => {
    if (!session) return null;
    const bookedIds = new Set(bookings.map((b) => b.session_id));
    const bookedSessions = sessions.filter((s) => bookedIds.has(s.id));
    return hasConflict(session, bookedSessions);
  }, [session, sessions, bookings]);

  useLayoutEffect(() => {
    if (session) {
      navigation.setOptions({ title: `Book ${session.subject}` });
    }
  }, [navigation, session]);

  if (!session) {
    return <StatusView emptyText="Session not found." />;
  }

  const handleSubmit = async () => {
    const cleanId = studentId.trim();
    const cleanTopic = topic.trim();
    const nextIdErr = /^\d{10}$/.test(cleanId) ? '' : 'A student ID has 10 digits.';
    const nextTopicErr =
      cleanTopic.length >= 5 ? '' : 'Describe the topic in at least 5 characters.';

    setIdError(nextIdErr);
    setTopicError(nextTopicErr);
    setSubmitError('');
    if (nextIdErr || nextTopicErr) return;

    try {
      await bookMut.mutateAsync({
        sessionId: session.id,
        studentId: cleanId,
        topic: cleanTopic,
      });
      navigation.goBack();
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : 'Booking failed.');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.select({ ios: 'padding', default: 'height' })}
      keyboardVerticalOffset={Platform.select({ ios: 80, default: 0 })}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {conflict ? (
          <View style={styles.conflictBox}>
            <Text style={styles.conflictTitle}>Schedule conflict</Text>
            <Text style={styles.conflictText}>
              You already booked {conflict.subject} on {conflict.day}{' '}
              {formatTime12h(conflict.start_time)} – {formatTime12h(conflict.end_time)}.
            </Text>
          </View>
        ) : null}

        <FormField
          label="Student ID"
          value={studentId}
          onChangeText={setStudentId}
          placeholder="e.g. 2023301234"
          keyboardType="number-pad"
          maxLength={10}
          error={idError || undefined}
        />

        <FormField
          label="What do you need help with?"
          value={topic}
          onChangeText={setTopic}
          placeholder="e.g. Binary search trees"
          multiline
          style={styles.textArea}
          error={topicError || undefined}
        />

        {submitError ? <Text style={styles.submitError}>{submitError}</Text> : null}

        <PrimaryButton
          title={conflict ? 'Book anyway' : 'Confirm booking'}
          onPress={handleSubmit}
          loading={bookMut.isPending}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  content: { padding: 18, paddingBottom: 36 },
  conflictBox: {
    backgroundColor: '#FEF3C7',
    borderColor: '#F59E0B',
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },
  conflictTitle: { fontSize: 13, fontWeight: '800', color: '#92400E' },
  conflictText: { fontSize: 13, color: '#78350F', marginTop: 3 },
  textArea: { minHeight: 84, textAlignVertical: 'top' },
  submitError: { color: '#DC2626', fontSize: 13, marginBottom: 12, fontWeight: '600' },
});
