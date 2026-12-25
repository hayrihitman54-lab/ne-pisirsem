import { Platform } from 'react-native';

export const COLORS = {
  // Warm culinary cream & paper surfaces
  cream: '#FAF6F0',
  creamDeep: '#F2E9DC',
  surface: '#FFFFFF',
  surfaceWarm: '#FFFDF9',
  border: '#E8DEC8',
  borderLight: '#F0E7D8',

  // Primary terracotta & spice accents
  terracotta: '#D95D39',
  terracottaDark: '#B84524',
  terracottaLight: '#FDECE6',
  saffron: '#E59A2B',
  saffronLight: '#FEF5E4',

  // Olive & herb accents
  olive: '#5C7457',
  oliveDark: '#445940',
  oliveLight: '#EBF2E9',

  // Espresso & warm inks
  espresso: '#2A211C',
  inkSecondary: '#5F5148',
  inkMuted: '#8F8075',

  // Semantic feedback
  success: '#3F7D4E',
  successLight: '#E6F4EA',
  danger: '#C9423B',
  dangerLight: '#FDECEC',
  white: '#FFFFFF',
  overlay: 'rgba(42, 33, 28, 0.55)',
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
} as const;

export const RADIUS = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 26,
  pill: 999,
} as const;

export const SHADOWS = {
  card: Platform.select({
    ios: {
      shadowColor: '#2A211C',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.08,
      shadowRadius: 16,
    },
    android: {
      elevation: 4,
    },
    default: {
      shadowColor: '#2A211C',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.08,
      shadowRadius: 16,
    },
  }),
  floating: Platform.select({
    ios: {
      shadowColor: '#2A211C',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.14,
      shadowRadius: 22,
    },
    android: {
      elevation: 8,
    },
    default: {
      shadowColor: '#2A211C',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.14,
      shadowRadius: 22,
    },
  }),
  soft: Platform.select({
    ios: {
      shadowColor: '#2A211C',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
    },
    android: {
      elevation: 2,
    },
    default: {
      shadowColor: '#2A211C',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
    },
  }),
};
