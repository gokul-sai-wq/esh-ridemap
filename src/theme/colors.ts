import { Platform } from 'react-native';

export const Fonts = {
  regular: Platform.select({
    web: '"IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    default: 'PlusJakartaSans_400Regular',
  }),
  medium: Platform.select({
    web: '"IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    default: 'PlusJakartaSans_500Medium',
  }),
  semiBold: Platform.select({
    web: '"IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    default: 'PlusJakartaSans_600SemiBold',
  }),
  bold: Platform.select({
    web: '"IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    default: 'PlusJakartaSans_700Bold',
  }),
  extraBold: Platform.select({
    web: '"IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    default: 'PlusJakartaSans_800ExtraBold',
  }),
};

export const LightColors = {
  // Core RideMap Brand Lime
  lime: '#84DB18',
  limeBright: '#82E016',
  limeDeep: '#6EC212',
  limeSoft: '#EBF9D6',
  limeTint: '#F2FBE3',
  limeBorder: '#C7EC8D',

  // Emerald / Mint accents
  emerald: '#1DA955',
  emeraldDark: '#127038',
  emeraldText: '#16793E',
  mintBg: '#EDFBF1',
  mintBadgeBg: '#DDF6E4',
  mintBorder: '#BFEAD0',

  // Neutrals & surfaces
  white: '#FFFFFF',
  surface: '#F7F9FB',
  surfaceMuted: '#F2F4F7',
  surfaceAlt: '#F1F5F9',
  border: '#E5EAEF',
  borderStrong: '#D5DCE4',
  divider: '#EDF1F5',

  // Text
  textPrimary: '#111827',
  textSecondary: '#475569',
  textTertiary: '#64748B',
  textMuted: '#94A3B8',

  // Status / Category icon tones
  amberBg: '#FEF3D6',
  amberText: '#D97706',
  skyBg: '#E3F2FD',
  skyText: '#0284C7',
  peachBg: '#FFEDD5',
  peachText: '#EA580C',
  lavenderBg: '#F3E8FF',
  lavenderText: '#9333EA',
  slateIconBg: '#EEF2F6',
  slateIconText: '#475569',

  // Board titles
  boardMaroon: '#8B262B',
  boardNavy: '#1D3F66',

  // Semantic
  danger: '#C62828',
  dangerBg: '#FEECEC',
  busYellow: '#F4C430',
  busYellowDark: '#D9A616',
};

export const DarkColors: typeof LightColors = {
  // Core RideMap Brand Lime
  lime: '#84DB18',
  limeBright: '#8EE622',
  limeDeep: '#95EC2B',
  limeSoft: '#1E2D10',
  limeTint: '#19250E',
  limeBorder: '#3C5C1A',

  // Emerald / Mint accents
  emerald: '#22C55E',
  emeraldDark: '#86EFAC',
  emeraldText: '#4ADE80',
  mintBg: '#0F2418',
  mintBadgeBg: '#163523',
  mintBorder: '#235237',

  // Neutrals & surfaces (OLED-friendly deep dark matching Settings reference)
  white: '#121417',
  surface: '#000000',
  surfaceMuted: '#1E2126',
  surfaceAlt: '#262A31',
  border: '#242830',
  borderStrong: '#343A45',
  divider: '#1C2027',

  // Text
  textPrimary: '#F3F4F6',
  textSecondary: '#B3BAC5',
  textTertiary: '#8D96A5',
  textMuted: '#64748B',

  // Status / Category icon tones
  amberBg: '#2C220D',
  amberText: '#FBBF24',
  skyBg: '#0F2537',
  skyText: '#38BDF8',
  peachBg: '#2E1B0E',
  peachText: '#FB923C',
  lavenderBg: '#261638',
  lavenderText: '#C084FC',
  slateIconBg: '#1E232B',
  slateIconText: '#CBD5E1',

  // Board titles
  boardMaroon: '#F87171',
  boardNavy: '#60A5FA',

  // Semantic
  danger: '#F87171',
  dangerBg: '#2E1414',
  busYellow: '#F4C430',
  busYellowDark: '#D9A616',
};

export type ThemeColors = typeof LightColors;
export const Colors = LightColors;

export function getThemeColors(isDark: boolean): ThemeColors {
  return isDark ? DarkColors : LightColors;
}

export const Shadows = {
  card: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  floating: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 5,
  },
  sheet: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 10,
  },
};

export const Radius = {
  xs: 6,
  sm: 10,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
};
