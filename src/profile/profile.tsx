import Storage from 'expo-sqlite/kv-store';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { resolveTheme, type ThemePreference } from '@/theme';

export const styleOptions = ['Minimal', 'Classic', 'Streetwear', 'Smart', 'Sporty'] as const;
export const colorOptions = ['Black', 'White', 'Navy', 'Beige', 'Olive', 'Burgundy'] as const;
export const measurementNames = ['Chest', 'Waist', 'Inseam', 'Shoulder', 'Sleeve length', 'Neck', 'Hip', 'Thigh', 'Foot length'] as const;
export const fitOptions = ['Slim', 'Regular', 'Relaxed', 'Oversized'] as const;
export type Measurement = typeof measurementNames[number];
export type Fit = typeof fitOptions[number];

export type Profile = {
  name: string;
  theme: ThemePreference;
  styles: string[];
  colors: string[];
  brands: string;
  sizes: Partial<Record<Measurement, string>>;
  fit: Fit;
};

const defaultProfile: Profile = { name: 'aanya', theme: 'system', styles: [], colors: [], brands: '', sizes: {}, fit: 'Regular' };
const storageKey = 'vastraa.profile.v1';

function parseProfile(value: string): Profile {
  const data: unknown = JSON.parse(value);
  if (!data || typeof data !== 'object') throw new Error('Invalid saved profile');
  const p = data as Record<string, unknown>;
  if (typeof p.name !== 'string' || typeof p.brands !== 'string' ||
      !['system', 'light', 'dark'].includes(String(p.theme)) ||
      !Array.isArray(p.styles) || !p.styles.every((s: unknown) => typeof s === 'string') ||
      !Array.isArray(p.colors) || !p.colors.every((s: unknown) => typeof s === 'string') ||
      !p.sizes || typeof p.sizes !== 'object' || Array.isArray(p.sizes) ||
      !Object.values(p.sizes).every((s) => typeof s === 'string') ||
      !fitOptions.some((fit) => fit === p.fit)) {
    throw new Error('Invalid saved profile');
  }
  return p as Profile;
}

type ProfileContextValue = {
  profile: Profile;
  updateProfile: (change: Partial<Profile>) => void;
  openingKey: number;
  replayOpening: () => void;
};

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const current = useRef<Profile>(defaultProfile);
  const writes = useRef<Promise<void>>(Promise.resolve());
  const [loadError, setLoadError] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [openingKey, setOpeningKey] = useState(0);
  const systemScheme = useColorScheme();

  const load = useCallback(async () => {
    setLoadError(false);
    try {
      const saved = await Storage.getItem(storageKey);
      current.current = saved === null ? defaultProfile : parseProfile(saved);
      setProfile(current.current);
    } catch (error) {
      console.error('Unable to load VASTRAA profile:', error);
      setLoadError(true);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const save = useCallback((next: Profile) => {
    writes.current = writes.current.then(async () => {
      try {
        await Storage.setItem(storageKey, JSON.stringify(next));
        setSaveError(false);
      } catch (error) {
        console.error('Unable to save VASTRAA profile:', error);
        setSaveError(true);
      }
    });
  }, []);

  const updateProfile = useCallback((change: Partial<Profile>) => {
    const next = { ...current.current, ...change };
    current.current = next;
    setProfile(next);
    save(next);
  }, [save]);

  if (!profile) {
    const theme = resolveTheme('system', systemScheme);
    return (
      <SafeAreaView style={[styles.loading, { backgroundColor: theme.bg }]}>
        {loadError && <>
          <Text style={[styles.error, { color: theme.ink }]}>Could not load your saved profile. Your data has not been replaced.</Text>
          <Pressable accessibilityRole="button" onPress={() => void load()} style={[styles.retry, { borderColor: theme.accent }]}>
            <Text style={{ color: theme.accent }}>Try again</Text>
          </Pressable>
        </>}
      </SafeAreaView>
    );
  }

  return (
    <ProfileContext.Provider value={{ profile, updateProfile, openingKey, replayOpening: () => setOpeningKey((key) => key + 1) }}>
      {children}
      {saveError && (
        <View accessibilityLiveRegion="polite" style={[styles.saveError, { backgroundColor: resolveTheme(profile.theme, systemScheme).card }]}>
          <Text style={{ color: resolveTheme(profile.theme, systemScheme).ink }}>Changes could not be saved.</Text>
          <Pressable accessibilityRole="button" onPress={() => save(current.current)}>
            <Text style={{ color: resolveTheme(profile.theme, systemScheme).accent }}>Retry</Text>
          </Pressable>
        </View>
      )}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const value = useContext(ProfileContext);
  if (!value) throw new Error('ProfileProvider is missing');
  return value;
}

export function useAppTheme() {
  const { profile } = useProfile();
  const systemScheme = useColorScheme();
  return resolveTheme(profile.theme, systemScheme);
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  error: { textAlign: 'center', fontSize: 16 },
  retry: { borderWidth: 1, borderRadius: 4, padding: 12, marginTop: 16 },
  saveError: { padding: 12, flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
});
