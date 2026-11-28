import { StyleSheet, Text, View } from 'react-native';

import { fontSize, radius, spacing } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';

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
    <View accessibilityRole="alert" style={[styles.box, { backgroundColor: colors.dangerSurface }]}>
      <Text style={[styles.message, { color: colors.danger }]}>{message}</Text>
      <Text style={[styles.code, { color: colors.textMuted }]}>
        {codeLabel}: {code}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderRadius: radius.md, padding: spacing.md, gap: spacing.xs },
  message: { fontSize: fontSize.body },
  code: { fontSize: fontSize.small },
});
