import { Pressable, StyleSheet, Text } from 'react-native';

import { fontSize, minTouchSize, radius, spacing } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';

type ButtonProps = {
  label: string;
  onPress: () => void;
  /** Spoken by screen readers; defaults to the label. */
  accessibilityLabel?: string;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  /** For toggle-style buttons, e.g. a mode switch. */
  selected?: boolean;
};

export function Button({
  label,
  onPress,
  accessibilityLabel,
  variant = 'primary',
  disabled = false,
  selected,
}: ButtonProps) {
  const { colors } = useTheme();
  const palette = {
    primary: { background: colors.primary, text: colors.primaryText, border: colors.primary },
    secondary: { background: 'transparent', text: colors.text, border: colors.border },
    danger: { background: 'transparent', text: colors.danger, border: colors.danger },
  }[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled, selected }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: palette.background,
          borderColor: palette.border,
          opacity: disabled ? 0.4 : pressed ? 0.7 : 1,
        },
      ]}
    >
      <Text style={[styles.label, { color: palette.text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: minTouchSize,
    minWidth: minTouchSize,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontSize: fontSize.body, fontWeight: '600' },
});
