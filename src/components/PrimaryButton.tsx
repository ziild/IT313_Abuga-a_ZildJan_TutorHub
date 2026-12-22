import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

type PrimaryButtonProps = {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'navy' | 'gold' | 'outline' | 'danger';
};

export function PrimaryButton({
  title,
  onPress,
  disabled,
  loading,
  variant = 'navy',
}: PrimaryButtonProps) {
  const isDisabled = disabled || loading;
  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.btn,
        styles[variant],
        isDisabled && styles.disabled,
        pressed && !isDisabled && styles.pressed,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'navy' ? '#FFFFFF' : '#1A1751'} />
      ) : (
        <Text style={[styles.text, styles[`${variant}Text`]]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    borderRadius: 10,
    paddingVertical: 13,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navy: { backgroundColor: '#1A1751' },
  gold: { backgroundColor: '#F59E0B' },
  outline: { backgroundColor: '#FFFFFF', borderWidth: 1.2, borderColor: '#1A1751' },
  danger: { backgroundColor: '#FFFFFF', borderWidth: 1.2, borderColor: '#DC2626' },
  disabled: { opacity: 0.5 },
  pressed: { opacity: 0.85 },
  text: { fontSize: 15, fontWeight: '700' },
  navyText: { color: '#FFFFFF' },
  goldText: { color: '#0F172A' },
  outlineText: { color: '#1A1751' },
  dangerText: { color: '#DC2626' },
});
