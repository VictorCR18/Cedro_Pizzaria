'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ThemeState {
  isDark: boolean;
  toggleTheme: () => void;
  setTheme: (isDark: boolean) => void;
}

export const useTheme = create<ThemeState>()(
  persist(
    (set, get) => ({
      isDark: false,
      toggleTheme: () => {
        const isDark = !get().isDark;
        set({ isDark });
      },
      setTheme: (isDark) => {
        set({ isDark });
      },
    }),
    {
      name: 'cedro-theme',
    }
  )
);
