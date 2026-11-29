import { db } from './db';
import { getPreference, setPreferences } from './repositories';
import { profileSchema, preferencesSchema, type Preferences, type Profile } from './schema';
import { uid } from '../lib/id';

export const DEFAULT_PREFERENCES: Preferences = {
  id: 'default',
  theme: 'dark',
  accent: 'violet',
  reduceMotion: false,
  compact: false,
  notifications: true,
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  sessionsBeforeLongBreak: 4,
  autoStartBreaks: false,
  dailyGoalMinutes: 120,
};

export async function ensureProfile(name?: string): Promise<Profile> {
  const existing = await db.profiles.toArray();
  if (existing.length > 0) return profileSchema.parse(existing[0]);
  const now = new Date().toISOString();
  const profile = profileSchema.parse({
    id: uid('profile'),
    name: name?.trim() || 'Student',
    academicLevel: '',
    school: '',
    avatarColor: '#B98AFF',
    onboardingComplete: false,
    createdAt: now,
    updatedAt: now,
  });
  await db.profiles.add(profile);
  return profile;
}

export async function ensurePreferences(): Promise<Preferences> {
  const existing = await getPreference('default');
  if (existing) return existing;
  const prefs = preferencesSchema.parse(DEFAULT_PREFERENCES);
  await setPreferences(prefs);
  return prefs;
}

export async function bootstrap(): Promise<{ profile: Profile; preferences: Preferences }> {
  const [profile, preferences] = await Promise.all([ensureProfile(), ensurePreferences()]);
  return { profile, preferences };
}
