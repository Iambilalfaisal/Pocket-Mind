import { StyleSheet, Text, View } from 'react-native';

import { fontSize, radius, spacing } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';

type BadgeProps = {
  label: string;
  /** `active` is for something in progress (downloading, loading). */
  tone?: 'neutral' | 'success' | 'warning' | 'active';
  /** A small glowing dot before the label. */
  dot?: boolean;
};

export function Badge({ label, tone = 'neutral', dot = false }: BadgeProps) {
  const { colors } = useTheme();
  const palette = {
    neutral: { background: colors.surfaceRaised, text: colors.textMuted },
    success: { background: colors.successSurface, text: colors.success },
    warning: { background: colors.warningSurface, text: colors.text },
    active: { background: colors.surfaceRaised, text: colors.primary },
  }[tone];

  return (
    <View style={[styles.base, { backgroundColor: palette.background }]}>
      {dot && (
        <View style={[styles.dot, { backgroundColor: palette.text, shadowColor: palette.text }]} />
      )}
      <Text style={[styles.label, { color: palette.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    shadowOpacity: 0.9,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 0 },
  },
  label: { fontSize: fontSize.small, fontWeight: '700' },
});
