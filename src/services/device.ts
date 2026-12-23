import { Linking } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export type PhotoResult =
  | { status: 'ok'; uri: string }
  | { status: 'canceled' }
  | { status: 'denied' }
  | { status: 'blocked' };

export async function pickLibraryPhoto(): Promise<PhotoResult> {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) {
    return { status: perm.canAskAgain ? 'denied' : 'blocked' };
  }
  const res = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.7,
  });
  if (res.canceled || !res.assets[0]) return { status: 'canceled' };
  return { status: 'ok', uri: res.assets[0].uri };
}

export async function takeCameraPhoto(): Promise<PhotoResult> {
  const perm = await ImagePicker.requestCameraPermissionsAsync();
  if (!perm.granted) {
    return { status: perm.canAskAgain ? 'denied' : 'blocked' };
  }
  const res = await ImagePicker.launchCameraAsync({
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.7,
  });
  if (res.canceled || !res.assets[0]) return { status: 'canceled' };
  return { status: 'ok', uri: res.assets[0].uri };
}

export type LocationResult =
  | { status: 'ok'; lat: number; lng: number }
  | { status: 'denied' }
  | { status: 'blocked' };

export async function getCurrentCoords(): Promise<LocationResult> {
  const perm = await Location.requestForegroundPermissionsAsync();
  if (!perm.granted) {
    return { status: perm.canAskAgain ? 'denied' : 'blocked' };
  }
  const pos = await Location.getCurrentPositionAsync({});
  return { status: 'ok', lat: pos.coords.latitude, lng: pos.coords.longitude };
}

export async function scheduleSessionReminder(
  subject: string,
  room: string
): Promise<{ status: 'ok'; id: string } | { status: 'denied' | 'blocked' }> {
  const perm = await Notifications.requestPermissionsAsync();
  if (!perm.granted) {
    return { status: perm.canAskAgain ? 'denied' : 'blocked' };
  }
  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: `TutorHub Reminder: ${subject}`,
      body: `Your session in ${room} is starting soon.`,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 5,
    },
  });
  return { status: 'ok', id };
}

export async function cancelSessionReminder(id: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(id);
}

export function openAppSettings(): void {
  Linking.openSettings();
}
