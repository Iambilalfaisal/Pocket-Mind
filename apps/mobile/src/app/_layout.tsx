import { Stack } from 'expo-router';
import type { ErrorBoundaryProps } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text } from 'react-native';

import { useModelsBootstrap } from '@/features/models';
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
  useModelsBootstrap();

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.text,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ title: strings.app.name }} />
        <Stack.Screen name="models" options={{ title: strings.nav.models }} />
      </Stack>
    </>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: fontSize.title, fontWeight: '600', marginBottom: spacing.sm },
  body: { fontSize: fontSize.body, marginBottom: spacing.lg },
});
