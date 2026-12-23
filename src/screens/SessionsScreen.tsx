import React, { useCallback, useMemo } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { FilterChip } from '@/components/FilterChip';
import { SessionCard } from '@/components/SessionCard';
import { StatusView } from '@/components/StatusView';
import { useBookings } from '@/hooks/useBookings';
import { useSessions } from '@/hooks/useSessions';
import type { AppStackParamList, AppTabParamList } from '@/navigation/types';
import { useFilterStore } from '@/store/useFilterStore';
import { CATEGORIES, type TutorSession } from '@/types/tutoring';
import { filterSessions } from '@/utils/filterSessions';
import { hasConflict } from '@/utils/hasConflict';

type Props = CompositeScreenProps<
  BottomTabScreenProps<AppTabParamList, 'Sessions'>,
  NativeStackScreenProps<AppStackParamList>
>;

export function SessionsScreen({ navigation }: Props) {
  const query = useFilterStore((s) => s.query);
  const category = useFilterStore((s) => s.category);
  const setQuery = useFilterStore((s) => s.setQuery);
  const setCategory = useFilterStore((s) => s.setCategory);
  const clear = useFilterStore((s) => s.clear);

  const { data: sessions = [], isLoading, isRefetching, error, refetch } = useSessions();
  const { data: bookings = [], refetch: refetchBookings } = useBookings();

  const bookedIds = useMemo(() => new Set(bookings.map((b) => b.session_id)), [bookings]);
  const bookedSessions = useMemo(
    () => sessions.filter((s) => bookedIds.has(s.id)),
    [sessions, bookedIds]
  );

  const filtered = useMemo(
    () => filterSessions(sessions, query, category),
    [sessions, query, category]
  );

  const handleOpen = useCallback(
    (sessionId: number) => navigation.navigate('SessionDetails', { sessionId }),
    [navigation]
  );

  const handleRefresh = useCallback(() => {
    refetch();
    refetchBookings();
  }, [refetch, refetchBookings]);

  const renderItem = useCallback(
    ({ item }: { item: TutorSession }) => {
      const booked = bookedIds.has(item.id);
      const conflict = !booked && hasConflict(item, bookedSessions) !== null;
      return (
        <SessionCard
          session={item}
          booked={booked}
          conflict={conflict}
          onPress={handleOpen}
        />
      );
    },
    [bookedIds, bookedSessions, handleOpen]
  );

  if (isLoading) return <StatusView loading />;
  if (error) {
    return (
      <StatusView
        error={error instanceof Error ? error.message : 'Failed to load sessions.'}
        onRetry={handleRefresh}
      />
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchRow}>
        <Ionicons name="search" size={18} color="#64748B" />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search subject or tutor"
          placeholderTextColor="#94A3B8"
          style={styles.input}
        />
        {(query.length > 0 || category !== 'All') && (
          <Pressable onPress={clear}>
            <Text style={styles.clearText}>Clear</Text>
          </Pressable>
        )}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
        style={styles.chipsScroll}
      >
        {CATEGORIES.map((cat) => (
          <FilterChip
            key={cat}
            label={cat}
            selected={category === cat}
            onPress={() => setCategory(cat)}
          />
        ))}
      </ScrollView>

      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        refreshing={isRefetching}
        onRefresh={handleRefresh}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <Text style={styles.count}>
            {filtered.length} {filtered.length === 1 ? 'session' : 'sessions'} this week
          </Text>
        }
        ListEmptyComponent={
          <StatusView emptyText="No sessions match your search." />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    margin: 14,
    marginBottom: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 8,
  },
  input: { flex: 1, paddingVertical: 10, fontSize: 15, color: '#0F172A' },
  clearText: { color: '#1A1751', fontWeight: '700', fontSize: 13 },
  chipsScroll: { flexGrow: 0, flexShrink: 0, minHeight: 46 },
  chips: { paddingHorizontal: 14, paddingBottom: 10, alignItems: 'center' },
  list: { paddingHorizontal: 14, paddingBottom: 24, flexGrow: 1 },
  count: { fontSize: 13, color: '#64748B', marginBottom: 10 },
});
