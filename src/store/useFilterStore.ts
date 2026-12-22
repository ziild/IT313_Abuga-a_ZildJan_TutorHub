import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { FilterCategory } from '@/types/tutoring';

type FilterState = {
  query: string;
  category: FilterCategory;
  hydrated: boolean;
  setQuery: (query: string) => void;
  setCategory: (category: FilterCategory) => void;
  clear: () => void;
  setHydrated: () => void;
};

export const useFilterStore = create<FilterState>()(
  persist(
    (set) => ({
      query: '',
      category: 'All',
      hydrated: false,
      setQuery: (query) => set({ query }),
      setCategory: (category) => set({ category }),
      clear: () => set({ query: '', category: 'All' }),
      setHydrated: () => set({ hydrated: true }),
    }),
    {
      name: 'tutorhub:filter:v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ query: s.query, category: s.category }),
      onRehydrateStorage: () => (state) => state?.setHydrated(),
    }
  )
);
