import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from './PrimaryButton';

type StatusViewProps = {
  loading?: boolean;
  error?: string | null;
  emptyText?: string;
  onRetry?: () => void;
};

export function StatusView({ loading, error, emptyText, onRetry }: StatusViewProps) {
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#1A1751" />
        <Text style={styles.msg}>Loading...</Text>
      </View>
    );
  }
  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>
        {onRetry ? <PrimaryButton title="Retry" onPress={onRetry} /> : null}
      </View>
    );
  }
  return (
    <View style={styles.center}>
      <Text style={styles.msg}>{emptyText ?? 'Nothing to show.'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  msg: { fontSize: 14, color: '#64748B', textAlign: 'center' },
  errorText: { fontSize: 14, color: '#DC2626', textAlign: 'center' },
});
