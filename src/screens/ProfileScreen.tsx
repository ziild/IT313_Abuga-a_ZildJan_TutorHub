import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '@/components/PrimaryButton';
import { useAuth } from '@/context/AuthContext';
import { useBookings } from '@/hooks/useBookings';
import { signOut } from '@/services/authApi';
import {
  openAppSettings,
  pickLibraryPhoto,
  takeCameraPhoto,
  type PhotoResult,
} from '@/services/device';
import { useProfileStore } from '@/store/useProfileStore';

export function ProfileScreen() {
  const { session } = useAuth();
  const { data: bookings = [] } = useBookings();
  const photoUri = useProfileStore((s) => s.photoUri);
  const setPhotoUri = useProfileStore((s) => s.setPhotoUri);

  const [permState, setPermState] = useState<'none' | 'denied' | 'blocked'>('none');
  const [loggingOut, setLoggingOut] = useState(false);

  const checkedInCount = bookings.filter((b) => b.checked_in).length;

  const handlePhotoResult = (res: PhotoResult) => {
    if (res.status === 'canceled') return;
    if (res.status === 'ok') {
      setPhotoUri(res.uri);
      setPermState('none');
      return;
    }
    setPermState(res.status);
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await signOut();
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.avatarWrap}>
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.avatarImg} />
        ) : (
          <Text style={styles.noPhoto}>No photo</Text>
        )}
      </View>

      <Text style={styles.email}>{session?.user.email ?? 'Student'}</Text>
      <Text style={styles.stats}>
        {bookings.length} bookings · {checkedInCount} checked in
      </Text>

      <View style={styles.btnRow}>
        <View style={styles.half}>
          <PrimaryButton
            title="Choose photo"
            onPress={async () => handlePhotoResult(await pickLibraryPhoto())}
          />
        </View>
        <View style={styles.half}>
          <PrimaryButton
            title="Take photo"
            variant="outline"
            onPress={async () => handlePhotoResult(await takeCameraPhoto())}
          />
        </View>
      </View>

      {permState !== 'none' ? (
        <View style={styles.permCard}>
          <Text style={styles.permTitle}>Photo permission</Text>
          <Text style={styles.permText}>
            {permState === 'blocked'
              ? 'Blocked. Open Settings to allow it.'
              : 'Permission was denied. Tap again to retry.'}
          </Text>
          {permState === 'blocked' ? (
            <Pressable onPress={openAppSettings} style={styles.settingsBtn}>
              <Text style={styles.settingsText}>Open Settings</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      <View style={styles.logoutWrap}>
        <PrimaryButton
          title="Log out"
          variant="danger"
          onPress={handleLogout}
          loading={loggingOut}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', padding: 20, backgroundColor: '#F8FAFC' },
  avatarWrap: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 3,
    borderColor: '#F59E0B',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginTop: 12,
  },
  avatarImg: { width: '100%', height: '100%' },
  noPhoto: { color: '#64748B', fontSize: 13 },
  email: { fontSize: 17, fontWeight: '800', color: '#0F172A', marginTop: 14 },
  stats: { fontSize: 13, color: '#64748B', marginTop: 4, marginBottom: 20 },
  btnRow: { flexDirection: 'row', gap: 10, width: '100%' },
  half: { flex: 1 },
  permCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 12,
    marginTop: 16,
  },
  permTitle: { fontSize: 12, color: '#64748B' },
  permText: { fontSize: 13, fontWeight: '700', color: '#0F172A', marginTop: 2 },
  settingsBtn: { marginTop: 8 },
  settingsText: { color: '#1A1751', fontWeight: '700', fontSize: 13 },
  logoutWrap: { width: '100%', marginTop: 26 },
});
