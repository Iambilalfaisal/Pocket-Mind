import { useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { strings } from '@/i18n';
import { fontSize, minTouchSize, radius, spacing, usePressScale, useTheme } from '@/ui';

type ComposerProps = {
  isGenerating: boolean;
  /** No model is loaded, so nothing can be sent. */
  disabled: boolean;
  onSend: (text: string) => void;
  onStop: () => void;
};

/** Round send / stop button that springs when pressed. */
function RoundButton({
  glyph,
  label,
  onPress,
  tone,
  disabled = false,
}: {
  glyph: string;
  label: string;
  onPress: () => void;
  tone: 'primary' | 'danger';
  disabled?: boolean;
}) {
  const { colors } = useTheme();
  const { scale, handlers } = usePressScale(0.9);
  const background = disabled ? colors.surfaceRaised : colors[tone];
  const color = disabled ? colors.textMuted : colors.primaryText;

  return (
    <Pressable
      {...handlers}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
    >
      <Animated.View
        style={[
          styles.round,
          { backgroundColor: background, transform: [{ scale }] },
          !disabled && {
            shadowColor: colors[tone],
            shadowOpacity: 0.65,
            shadowRadius: 12,
            shadowOffset: { width: 0, height: 0 },
          },
        ]}
      >
        <Text style={[styles.glyph, { color }]}>{glyph}</Text>
      </Animated.View>
    </Pressable>
  );
}

export function Composer({ isGenerating, disabled, onSend, onStop }: ComposerProps) {
  const { colors } = useTheme();
  const [text, setText] = useState('');
  const [focused, setFocused] = useState(false);
  const canSend = !disabled && text.trim() !== '';

  const send = () => {
    onSend(text);
    setText('');
  };

  return (
    <View style={styles.row}>
      <View
        style={[
          styles.field,
          {
            backgroundColor: colors.surfaceRaised,
            borderColor: focused ? colors.primary : colors.border,
          },
          focused && {
            shadowColor: colors.primary,
            shadowOpacity: 0.4,
            shadowRadius: 10,
            shadowOffset: { width: 0, height: 0 },
          },
        ]}
      >
        <TextInput
          accessibilityLabel={strings.chat.inputLabel}
          placeholder={strings.chat.inputPlaceholder}
          placeholderTextColor={colors.textMuted}
          value={text}
          onChangeText={setText}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          editable={!disabled}
          multiline
          style={[styles.input, { color: colors.text }]}
        />
      </View>
      {isGenerating ? (
        <RoundButton glyph="■" label={strings.chat.stop} tone="danger" onPress={onStop} />
      ) : (
        <RoundButton
          glyph="↑"
          label={strings.chat.send}
          tone="primary"
          onPress={send}
          disabled={!canSend}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  field: {
    flex: 1,
    borderWidth: 1,
    borderRadius: radius.lg,
    minHeight: minTouchSize,
    justifyContent: 'center',
  },
  input: {
    maxHeight: 120,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    fontSize: fontSize.body,
  },
  round: {
    width: minTouchSize,
    height: minTouchSize,
    borderRadius: minTouchSize / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glyph: { fontSize: 22, fontWeight: '800' },
});
