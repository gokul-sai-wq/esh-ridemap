import { Platform } from 'react-native';

export const Fonts = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semiBold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extraBold: 'PlusJakartaSans_800ExtraBold',
  fallback: Platform.select({
    ios: 'System',
    android: 'Roboto',
    default: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  }),
};

export const Colors = {
  // Core RideMap Brand Lime (matched strictly to uploaded logo & UI)
  lime: '#84DB18',
  limeBright: '#82E016',
  limeDeep: '#6EC212',
  limeSoft: '#EBF9D6',
  limeTint: '#F2FBE3',
  limeBorder: '#C7EC8D',

  // Emerald / Mint accents (ETA card, live badges, active status)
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

  // Board titles (Screen 3)
  boardMaroon: '#8B262B',
  boardNavy: '#1D3F66',

  // Semantic
  danger: '#C62828',
  dangerBg: '#FEECEC',
  busYellow: '#F4C430',
  busYellowDark: '#D9A616',
};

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
