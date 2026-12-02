import { Link, Stack } from 'expo-router';
import type { ErrorBoundaryProps } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';

import { usePersistentLogs } from '@/features/diagnostics';
import { useModelsBootstrap, usePauseDownloadInBackground } from '@/features/models';
import { strings } from '@/i18n';
import { Button, Screen, fontSize, minTouchSize, spacing, useTheme } from '@/ui';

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

function HeaderLinks() {
  const { colors } = useTheme();
  return (
    <View style={styles.headerLinks}>
      {[
        { href: '/models', label: strings.nav.models },
        { href: '/diagnostics', label: strings.nav.diagnostics },
      ].map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          accessibilityRole="link"
          style={[styles.headerLink, { color: colors.primary }]}
        >
          {label}
        </Link>
      ))}
    </View>
  );
}

export default function RootLayout() {
  const { colors, isDark } = useTheme();
  usePersistentLogs();
  useModelsBootstrap();
  usePauseDownloadInBackground();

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
        <Stack.Screen
          name="index"
          options={{ title: strings.app.name, headerRight: () => <HeaderLinks /> }}
        />
        <Stack.Screen name="models" options={{ title: strings.nav.models }} />
        <Stack.Screen name="diagnostics" options={{ title: strings.nav.diagnostics }} />
      </Stack>
    </>
  );
}

const styles = StyleSheet.create({
  headerLinks: { flexDirection: 'row' },
  headerLink: {
    fontSize: fontSize.body,
    minHeight: minTouchSize,
    lineHeight: minTouchSize,
    paddingHorizontal: spacing.sm,
  },
  title: { fontSize: fontSize.title, fontWeight: '600', marginBottom: spacing.sm },
  body: { fontSize: fontSize.body, marginBottom: spacing.lg },
});
