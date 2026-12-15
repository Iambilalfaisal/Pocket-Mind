import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { spacing } from '../theme/tokens';
import { AuroraBackground } from './AuroraBackground';
import { useTheme } from '../theme/useTheme';

type ScreenProps = {
  children: ReactNode;
  /** Remove the default padding, e.g. for full-width lists. */
  flush?: boolean;
};

/** Themed full-screen container with the aurora backdrop; stays clear of the notch. The tab bar handles the bottom. */
export function Screen({ children, flush = false }: ScreenProps) {
  const { colors } = useTheme();
  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.root, { backgroundColor: colors.background }]}
    >
      <AuroraBackground />
      <View style={[styles.content, flush ? null : styles.padded]}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { flex: 1 },
  padded: { padding: spacing.lg },
});
