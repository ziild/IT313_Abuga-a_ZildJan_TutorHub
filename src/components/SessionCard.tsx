import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import type { TutorSession } from '@/types/tutoring';
import { formatTime12h } from '@/utils/filterSessions';

export type SessionCardProps = {
  session: TutorSession;
  booked: boolean;
  checkedIn?: boolean;
  conflict?: boolean;
  onPress: (sessionId: number) => void;
};

function SessionCardBase({
  session,
  booked,
  checkedIn,
  conflict,
  onPress,
}: SessionCardProps) {
  return (
    <Pressable
      onPress={() => onPress(session.id)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={[styles.avatar, { backgroundColor: session.color }]}>
        <Text style={styles.initial}>{session.subject[0]?.toUpperCase()}</Text>
      </View>

      <View style={styles.body}>
        <View style={styles.topRow}>
          <Text style={styles.subject} numberOfLines={1}>
            {session.subject}
          </Text>
          {checkedIn ? (
            <View style={[styles.badge, styles.checkedBadge]}>
              <Text style={styles.checkedText}>Checked in</Text>
            </View>
          ) : booked ? (
            <View style={[styles.badge, styles.bookedBadge]}>
              <Text style={styles.bookedText}>Booked</Text>
            </View>
          ) : conflict ? (
            <View style={[styles.badge, styles.conflictBadge]}>
              <Text style={styles.conflictText}>Conflict</Text>
            </View>
          ) : null}
        </View>

        <Text style={styles.meta} numberOfLines={1}>
          {session.category} · {session.day} {formatTime12h(session.start_time)}
        </Text>
        <Text style={styles.desc} numberOfLines={2}>
          {session.description}
        </Text>
      </View>
    </Pressable>
  );
}

export const SessionCard = React.memo(SessionCardBase);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOpacity: 0.08,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 2 },
      },
      android: { elevation: 2 },
      default: {},
    }),
  },
  pressed: { opacity: 0.82 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  initial: { color: '#FFFFFF', fontSize: 19, fontWeight: '800' },
  body: { flex: 1 },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  subject: { fontSize: 15, fontWeight: '700', color: '#0F172A', flexShrink: 1 },
  meta: { fontSize: 12, color: '#64748B', marginTop: 2 },
  desc: { fontSize: 13, color: '#334155', marginTop: 5, lineHeight: 18 },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99 },
  bookedBadge: { backgroundColor: '#F59E0B' },
  bookedText: { fontSize: 11, fontWeight: '700', color: '#0F172A' },
  checkedBadge: { backgroundColor: '#DCFCE7' },
  checkedText: { fontSize: 11, fontWeight: '700', color: '#166534' },
  conflictBadge: { backgroundColor: '#FEE2E2' },
  conflictText: { fontSize: 11, fontWeight: '700', color: '#B91C1C' },
});
