export type ThemePreference = 'light' | 'dark' | 'system';
export type ColorScheme = 'light' | 'dark';

export type Theme = {
  bg: string;
  bg2: string;
  card: string;
  ink: string;
  mute: string;
  line: string;
  accent: string;
  onAccent: string;
  bronze: string;
  flatLay: string;
  photoBackdrop: string;
};

export const themes: Record<ColorScheme, Theme> = {
  light: {
    bg: '#F1E6CF',
    bg2: '#E8D8BB',
    card: '#F8F0DD',
    ink: '#2E241B',
    mute: '#6B5C49',
    line: '#D3BF9C',
    accent: '#6E1F31',
    onAccent: '#F8F0DD',
    bronze: '#8C6231',
    flatLay: '#E4D3B2',
    photoBackdrop: '#F8F5EE',
  },
  dark: {
    bg: '#191A18',
    bg2: '#17231C',
    card: '#232522',
    ink: '#EDE3CE',
    mute: '#B3A893',
    line: '#3B3D36',
    accent: '#C79A55',
    onAccent: '#1C1710',
    bronze: '#C79A55',
    flatLay: '#2D322C',
    photoBackdrop: '#F8F5EE',
  },
};

export function resolveTheme(
  preference: ThemePreference,
  systemScheme: ColorScheme | null | undefined,
): Theme {
  const scheme = preference === 'system' ? systemScheme ?? 'light' : preference;
  return themes[scheme];
}
