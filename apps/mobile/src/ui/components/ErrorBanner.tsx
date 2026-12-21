import { StyleSheet, Text, View } from 'react-native';

import { fontSize, monoFont, radius, spacing } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';
import { FadeInView } from './FadeInView';

type ErrorBannerProps = {
  /** Friendly text for the user. */
  message: string;
  /** Module-prefixed error code, shown small so it can be reported. */
  code: string;
  codeLabel: string;
};

export function ErrorBanner({ message, code, codeLabel }: ErrorBannerProps) {
  const { colors } = useTheme();
  return (
    <FadeInView>
      <View
        accessibilityRole="alert"
        style={[styles.box, { backgroundColor: colors.dangerSurface, borderColor: colors.danger }]}
      >
        <View style={[styles.accent, { backgroundColor: colors.danger }]} />
        <Text style={[styles.message, { color: colors.danger }]}>{message}</Text>
        <Text style={[styles.code, { color: colors.textMuted }]}>
          {codeLabel}: {code}
        </Text>
      </View>
    </FadeInView>
  );
}

const styles = StyleSheet.create({
  box: {
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.md,
    paddingLeft: spacing.lg,
    gap: spacing.xs,
    overflow: 'hidden',
  },
  accent: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 4 },
  message: { fontSize: fontSize.body, fontWeight: '600' },
  code: { fontSize: fontSize.small, fontFamily: monoFont },
});
