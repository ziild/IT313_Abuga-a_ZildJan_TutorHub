import React, { useCallback, useMemo } from 'react';
import { SectionList, StyleSheet, Text, View } from 'react-native';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SessionCard } from '@/components/SessionCard';
import { StatusView } from '@/components/StatusView';
import { useBookings } from '@/hooks/useBookings';
import { useSessions } from '@/hooks/useSessions';
import type { AppStackParamList, AppTabParamList } from '@/navigation/types';
import { DAYS_ORDER, type Booking, type TutorSession } from '@/types/tutoring';

type Props = CompositeScreenProps<
  BottomTabScreenProps<AppTabParamList, 'MyBookings'>,
  NativeStackScreenProps<AppStackParamList>
>;

type BookedItem = { session: TutorSession; booking: Booking };

export function MyBookingsScreen({ navigation }: Props) {
  const { data: sessions = [], refetch: refetchSessions } = useSessions();
  const { data: bookings = [], isLoading, isRefetching, error, refetch } = useBookings();

  // F22 Enhancement: group booked sessions in weekday order (Mon -> Sat)
  const sections = useMemo(() => {
    const map = new Map<number, TutorSession>(sessions.map((s) => [s.id, s]));
    const items: BookedItem[] = bookings
      .map((booking) => {
        const session = map.get(booking.session_id);
        return session ? { session, booking } : null;
      })
      .filter((x): x is BookedItem => x !== null);

    return DAYS_ORDER.map((day) => ({
      title: day,
      data: items.filter((i) => i.session.day === day),
    })).filter((sec) => sec.data.length > 0);
  }, [sessions, bookings]);

  const handleOpen = useCallback(
    (sessionId: number) => navigation.navigate('SessionDetails', { sessionId }),
    [navigation]
  );

  const handleRefresh = useCallback(() => {
    refetch();
    refetchSessions();
  }, [refetch, refetchSessions]);

  if (isLoading) return <StatusView loading />;
  if (error) {
    return (
      <StatusView
        error={error instanceof Error ? error.message : 'Failed to load bookings.'}
        onRetry={handleRefresh}
      />
    );
  }

  return (
    <View style={styles.container}>
      <SectionList
        sections={sections}
        keyExtractor={(item) => String(item.booking.id)}
        refreshing={isRefetching}
        onRefresh={handleRefresh}
        contentContainerStyle={styles.list}
        renderSectionHeader={({ section }) => (
          <Text style={styles.header}>{section.title}</Text>
        )}
        renderItem={({ item }) => (
          <SessionCard
            session={item.session}
            booked
            checkedIn={item.booking.checked_in}
            onPress={handleOpen}
          />
        )}
        ListEmptyComponent={
          <StatusView emptyText="No bookings yet. Book a session from the Sessions tab." />
        }
        ListFooterComponent={
          sections.length > 0 ? (
            <Text style={styles.rlsNote}>Only your own bookings appear here (RLS).</Text>
          ) : undefined
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  list: { padding: 14, paddingBottom: 24, flexGrow: 1 },
  header: {
    fontSize: 12,
    fontWeight: '800',
    color: '#64748B',
    textTransform: 'uppercase',
    marginTop: 6,
    marginBottom: 8,
  },
  rlsNote: { fontSize: 12, color: '#64748B', textAlign: 'center', marginTop: 8 },
});
