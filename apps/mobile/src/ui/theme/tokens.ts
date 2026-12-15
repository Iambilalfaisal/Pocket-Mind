import { Platform } from 'react-native';

export type ThemeColors = {
  background: string;
  surface: string;
  /** Cards and inputs that sit on top of `surface`. */
  surfaceRaised: string;
  text: string;
  textMuted: string;
  border: string;
  primary: string;
  primaryText: string;
  secondary: string;
  danger: string;
  dangerSurface: string;
  success: string;
  successSurface: string;
  warningSurface: string;
};

/** "Aurora": deep ink with cyan and violet light. */
export const darkColors: ThemeColors = {
  background: '#070B14',
  surface: '#0F1626',
  surfaceRaised: '#16203A',
  text: '#EAF1FF',
  textMuted: '#8A98B5',
  border: '#1F2B47',
  primary: '#22D3EE',
  primaryText: '#03121A',
  secondary: '#7C4DFF',
  danger: '#FB7185',
  dangerSurface: '#2A1220',
  success: '#34D399',
  successSurface: '#0E2A25',
  warningSurface: '#2A2412',
};

export const lightColors: ThemeColors = {
  background: '#F3F6FB',
  surface: '#FFFFFF',
  surfaceRaised: '#E9EFFA',
  text: '#0B1426',
  textMuted: '#55627D',
  border: '#D5DEEE',
  primary: '#0E7490',
  primaryText: '#FFFFFF',
  secondary: '#6D4AE8',
  danger: '#C0243D',
  dangerSurface: '#FDECEF',
  success: '#0F8A5F',
  successSurface: '#E1F6EE',
  warningSurface: '#FFF4D6',
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 } as const;
export const radius = { sm: 8, md: 14, lg: 22, pill: 999 } as const;
export const fontSize = { small: 13, body: 16, title: 20, display: 28 } as const;

/** For numbers and logs; both are always installed. */
export const monoFont = Platform.select({ ios: 'Menlo', default: 'monospace' });

/** Smallest comfortable tap target (iOS HIG: 44pt). */
export const minTouchSize = 44;
