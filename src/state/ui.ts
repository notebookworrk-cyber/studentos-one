import { create } from 'zustand';
import type { Preferences } from '../data/schema';

export interface UIState {
  theme: 'dark' | 'light' | 'system';
  accent: string;
  reduceMotion: boolean;
  compact: boolean;
  sidebarCollapsed: boolean;
  paletteOpen: boolean;
  quickCaptureOpen: boolean;
  moreOpen: boolean;
  booted: boolean;
  setTheme: (theme: UIState['theme']) => void;
  setPaletteOpen: (open: boolean) => void;
  setQuickCaptureOpen: (open: boolean) => void;
  setMoreOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  applyPreferences: (prefs: Preferences) => void;
  setBooted: (booted: boolean) => void;
}

export const useUI = create<UIState>((set) => ({
  theme: 'dark',
  accent: 'violet',
  reduceMotion: false,
  compact: false,
  sidebarCollapsed: false,
  paletteOpen: false,
  quickCaptureOpen: false,
  moreOpen: false,
  booted: false,
  setTheme: (theme) => set({ theme }),
  setPaletteOpen: (paletteOpen) => set({ paletteOpen }),
  setQuickCaptureOpen: (quickCaptureOpen) => set({ quickCaptureOpen }),
  setMoreOpen: (moreOpen) => set({ moreOpen }),
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  applyPreferences: (prefs) => set({
    theme: prefs.theme,
    accent: prefs.accent,
    reduceMotion: prefs.reduceMotion,
    compact: prefs.compact,
  }),
  setBooted: (booted) => set({ booted }),
}));
