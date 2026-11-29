import { create } from 'zustand';
import { db } from '../data/db';
import { profileSchema, type Profile } from '../data/schema';

interface ProfileState {
  profile: Profile | null;
  setProfile: (profile: Profile) => void;
  updateName: (name: string) => Promise<void>;
}

export const useProfile = create<ProfileState>((set, get) => ({
  profile: null,
  setProfile: (profile) => set({ profile }),
  updateName: async (name) => {
    const current = get().profile;
    if (!current || !name.trim()) return;
    const next = profileSchema.parse({ ...current, name: name.trim(), updatedAt: new Date().toISOString() });
    await db.profiles.put(next);
    set({ profile: next });
  },
}));
