import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

export function SplashScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>TutorHub</Text>
      <ActivityIndicator size="large" color="#F59E0B" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1751',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  title: { color: '#FFFFFF', fontSize: 30, fontWeight: '800' },
});
