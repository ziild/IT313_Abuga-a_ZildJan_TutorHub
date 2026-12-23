import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type ProfileState = {
  photoUri: string | null;
  reminders: Record<number, string>;
  setPhotoUri: (uri: string | null) => void;
  setReminder: (sessionId: number, notifId: string) => void;
  clearReminder: (sessionId: number) => void;
};

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      photoUri: null,
      reminders: {},
      setPhotoUri: (photoUri) => set({ photoUri }),
      setReminder: (sessionId, notifId) =>
        set((s) => ({ reminders: { ...s.reminders, [sessionId]: notifId } })),
      clearReminder: (sessionId) =>
        set((s) => {
          const next = { ...s.reminders };
          delete next[sessionId];
          return { reminders: next };
        }),
    }),
    {
      name: 'tutorhub:profile:v1',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
