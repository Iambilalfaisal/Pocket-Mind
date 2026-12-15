import { useState } from 'react';
import { Animated, Pressable, StyleSheet, Text } from 'react-native';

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
  const [scale] = useState(() => new Animated.Value(1));
  const pressTo = (toValue: number) =>
    Animated.spring(scale, { toValue, friction: 7, tension: 220, useNativeDriver: true }).start();
  const palette = {
    primary: { background: colors.primary, text: colors.primaryText, border: colors.primary },
    secondary: { background: 'transparent', text: colors.text, border: colors.border },
    danger: { background: 'transparent', text: colors.danger, border: colors.danger },
  }[variant];

  return (
    <Pressable
      onPressIn={() => pressTo(0.96)}
      onPressOut={() => pressTo(1)}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled, selected }}
      disabled={disabled}
      onPress={onPress}
    >
      <Animated.View
        style={[
          styles.base,
          {
            backgroundColor: palette.background,
            borderColor: palette.border,
            opacity: disabled ? 0.4 : 1,
            transform: [{ scale }],
          },
          variant === 'primary' &&
            !disabled && {
              shadowColor: colors.primary,
              shadowOpacity: 0.5,
              shadowRadius: 12,
              shadowOffset: { width: 0, height: 2 },
            },
        ]}
      >
        <Text style={[styles.label, { color: palette.text }]}>{label}</Text>
      </Animated.View>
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
