import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import type { ErrorBoundaryProps } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text } from 'react-native';

import { usePersistentLogs } from '@/features/diagnostics';
import { useModelsBootstrap, usePauseDownloadInBackground } from '@/features/models';
import { strings } from '@/i18n';
import { Button, Screen, fontSize, spacing, useTheme } from '@/ui';

/** Root error boundary: any uncaught render error ends up here instead of a white screen. */
export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  const { colors } = useTheme();
  return (
    <Screen>
      <Text style={[styles.title, { color: colors.text }]}>{strings.errors.boundaryTitle}</Text>
      <Text style={[styles.body, { color: colors.textMuted }]}>{strings.errors.boundaryBody}</Text>
      <Button label={strings.errors.tryAgain} onPress={() => void retry()} />
    </Screen>
  );
}

export default function RootLayout() {
  const { colors, isDark } = useTheme();
  usePersistentLogs();
  useModelsBootstrap();
  usePauseDownloadInBackground();

  const base = isDark ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...base,
    colors: {
      ...base.colors,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      primary: colors.primary,
    },
  };

  return (
    <ThemeProvider value={navigationTheme}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }} />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: fontSize.title, fontWeight: '600', marginBottom: spacing.sm },
  body: { fontSize: fontSize.body, marginBottom: spacing.lg },
});
