export type ThemeColors = {
  background: string;
  surface: string;
  text: string;
  textMuted: string;
  border: string;
  primary: string;
  primaryText: string;
  danger: string;
  dangerSurface: string;
  success: string;
  successSurface: string;
  warningSurface: string;
};

export const lightColors: ThemeColors = {
  background: '#F5F6F8',
  surface: '#FFFFFF',
  text: '#15181D',
  textMuted: '#5B6470',
  border: '#D9DDE3',
  primary: '#1F6FEB',
  primaryText: '#FFFFFF',
  danger: '#B42318',
  dangerSurface: '#FDECEA',
  success: '#1A7F37',
  successSurface: '#E3F5E8',
  warningSurface: '#FFF4D6',
};

export const darkColors: ThemeColors = {
  background: '#0E1116',
  surface: '#181C23',
  text: '#F1F3F6',
  textMuted: '#9AA4B2',
  border: '#2B323C',
  primary: '#5B9BFF',
  primaryText: '#0E1116',
  danger: '#FF8A80',
  dangerSurface: '#3A1B19',
  success: '#6FD38A',
  successSurface: '#17301F',
  warningSurface: '#3A3217',
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 } as const;
export const radius = { sm: 8, md: 12, pill: 999 } as const;
export const fontSize = { small: 13, body: 16, title: 20 } as const;

/** Smallest comfortable tap target (iOS HIG: 44pt). */
export const minTouchSize = 44;
