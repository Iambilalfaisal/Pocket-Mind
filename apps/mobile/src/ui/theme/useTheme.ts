import { useColorScheme } from 'react-native';

import { darkColors, lightColors } from './tokens';

/** Dark unless the phone is explicitly set to light. */
export function useTheme() {
  const isDark = useColorScheme() !== 'light';
  return { isDark, colors: isDark ? darkColors : lightColors };
}
