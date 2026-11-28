import { StyleSheet, Text, View } from 'react-native';

import { fontSize, radius, spacing } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';

type BadgeProps = {
  label: string;
  tone?: 'neutral' | 'success' | 'warning';
};

export function Badge({ label, tone = 'neutral' }: BadgeProps) {
  const { colors } = useTheme();
  const palette = {
    neutral: { background: colors.border, text: colors.text },
    success: { background: colors.successSurface, text: colors.success },
    warning: { background: colors.warningSurface, text: colors.text },
  }[tone];

  return (
    <View style={[styles.base, { backgroundColor: palette.background }]}>
      <Text style={[styles.label, { color: palette.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  label: { fontSize: fontSize.small, fontWeight: '600' },
});
