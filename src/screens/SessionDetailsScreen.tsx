import React, { useLayoutEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PrimaryButton } from '@/components/PrimaryButton';
import { StatusView } from '@/components/StatusView';
import { useBookings } from '@/hooks/useBookings';
import { useCancelBooking, useCheckInBooking } from '@/hooks/useBookSession';
import { useSessions } from '@/hooks/useSessions';
import type { AppStackParamList } from '@/navigation/types';
import {
  cancelSessionReminder,
  getCurrentCoords,
  openAppSettings,
  scheduleSessionReminder,
} from '@/services/device';
import { useProfileStore } from '@/store/useProfileStore';
import { distanceM } from '@/utils/distance';
import { formatTime12h } from '@/utils/filterSessions';

type Props = NativeStackScreenProps<AppStackParamList, 'SessionDetails'>;

export function SessionDetailsScreen({ route, navigation }: Props) {
  const { sessionId } = route.params;
  const { data: sessions = [] } = useSessions();
  const { data: bookings = [] } = useBookings();
  const cancelMut = useCancelBooking();
  const checkInMut = useCheckInBooking();

  const reminderId = useProfileStore((s) => s.reminders[sessionId]);
  const setReminder = useProfileStore((s) => s.setReminder);
  const clearReminder = useProfileStore((s) => s.clearReminder);

  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [checkingIn, setCheckingIn] = useState(false);

  const session = sessions.find((s) => s.id === sessionId);
  const booking = bookings.find((b) => b.session_id === sessionId);

  useLayoutEffect(() => {
    if (session) {
      navigation.setOptions({ title: session.subject });
    }
  }, [navigation, session]);

  if (!session) {
    return <StatusView emptyText="Session not found." />;
  }

  const handleCheckIn = async () => {
    if (!booking) return;
    setCheckingIn(true);
    setStatusMsg(null);
    try {
      const loc = await getCurrentCoords();
      if (loc.status === 'denied') {
        setStatusMsg('Location permission denied. Allow it to check in.');
        return;
      }
      if (loc.status === 'blocked') {
        setStatusMsg('Location permission is blocked. Open Settings to allow it.');
        Alert.alert('Location Blocked', 'Enable location in Settings to check in.', [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open Settings', onPress: openAppSettings },
        ]);
        return;
      }
      const dist = distanceM(loc.lat, loc.lng, session.lat, session.lng);
      if (dist > 200) {
        setStatusMsg(`You are ${dist} m away. Move within 200 m to check in.`);
        return;
      }
      await checkInMut.mutateAsync(booking.id);
      setStatusMsg(`Checked in (${dist} m from room).`);
    } catch (e) {
      setStatusMsg(e instanceof Error ? e.message : 'Check-in failed.');
    } finally {
      setCheckingIn(false);
    }
  };

  const handleReminder = async () => {
    if (reminderId) {
      await cancelSessionReminder(reminderId);
      clearReminder(session.id);
      setStatusMsg('Reminder cancelled.');
      return;
    }
    const res = await scheduleSessionReminder(session.subject, session.room);
    if (res.status === 'ok') {
      setReminder(session.id, res.id);
      setStatusMsg('Reminder set (fires in 5 seconds for testing).');
    } else if (res.status === 'blocked') {
      setStatusMsg('Notifications blocked. Open Settings to enable.');
    } else {
      setStatusMsg('Notification permission denied.');
    }
  };

  const handleCancelBooking = () => {
    if (!booking) return;
    Alert.alert('Cancel Booking', `Cancel your slot for ${session.subject}?`, [
      { text: 'Keep', style: 'cancel' },
      {
        text: 'Cancel booking',
        style: 'destructive',
        onPress: () => cancelMut.mutate(booking.id),
      },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={[styles.banner, { backgroundColor: session.color }]}>
        <Text style={styles.bannerLetter}>{session.subject[0]?.toUpperCase()}</Text>
      </View>

      <Text style={styles.title}>{session.subject}</Text>
      <Text style={styles.sub}>
        {session.category} · {session.seats} seats
      </Text>
      <Text style={styles.desc}>{session.description}</Text>

      <View style={styles.infoCard}>
        <Text style={styles.infoLabel}>Tutor</Text>
        <Text style={styles.infoValue}>{session.tutor}</Text>
        <Text style={styles.infoLabel}>When</Text>
        <Text style={styles.infoValue}>
          {session.day}, {formatTime12h(session.start_time)} – {formatTime12h(session.end_time)}
        </Text>
        <Text style={styles.infoLabel}>Where</Text>
        <Text style={styles.infoValue}>{session.room}</Text>
      </View>

      {booking ? (
        <View style={styles.actions}>
          <Text style={styles.bookedLabel}>
            {booking.checked_in ? 'Checked in for this session.' : 'You booked this session.'}
          </Text>

          <View style={styles.row}>
            <View style={styles.half}>
              <PrimaryButton
                title={booking.checked_in ? 'Checked in' : 'Check in'}
                onPress={handleCheckIn}
                disabled={booking.checked_in}
                loading={checkingIn || checkInMut.isPending}
              />
            </View>
            <View style={styles.half}>
              <PrimaryButton
                title={reminderId ? 'Cancel reminder' : 'Remind me'}
                variant="gold"
                onPress={handleReminder}
              />
            </View>
          </View>

          {statusMsg ? (
            <View style={styles.msgBox}>
              <Text style={styles.msgText}>{statusMsg}</Text>
            </View>
          ) : null}

          <PrimaryButton
            title="Cancel booking"
            variant="danger"
            loading={cancelMut.isPending}
            onPress={handleCancelBooking}
          />
        </View>
      ) : (
        <PrimaryButton
          title="Book this session"
          onPress={() => navigation.navigate('BookSession', { sessionId: session.id })}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  content: { padding: 16, paddingBottom: 32 },
  banner: {
    height: 110,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  bannerLetter: { color: '#FFFFFF', fontSize: 44, fontWeight: '800' },
  title: { fontSize: 22, fontWeight: '800', color: '#0F172A' },
  sub: { fontSize: 13, color: '#64748B', marginTop: 2 },
  desc: { fontSize: 14, color: '#334155', marginTop: 10, lineHeight: 20 },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    marginVertical: 16,
    gap: 3,
  },
  infoLabel: { fontSize: 12, color: '#64748B', marginTop: 6 },
  infoValue: { fontSize: 14, fontWeight: '700', color: '#0F172A' },
  actions: { gap: 12 },
  bookedLabel: { textAlign: 'center', fontWeight: '700', color: '#166534', fontSize: 14 },
  row: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
  msgBox: {
    backgroundColor: '#FEF3C7',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  msgText: { color: '#78350F', fontSize: 13, textAlign: 'center', fontWeight: '600' },
});
