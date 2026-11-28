import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { strings } from '@/i18n';
import { Button, fontSize, minTouchSize, radius, spacing, useTheme } from '@/ui';

type ComposerProps = {
  isGenerating: boolean;
  /** No model is loaded, so nothing can be sent. */
  disabled: boolean;
  onSend: (text: string) => void;
  onStop: () => void;
};

export function Composer({ isGenerating, disabled, onSend, onStop }: ComposerProps) {
  const { colors } = useTheme();
  const [text, setText] = useState('');
  const canSend = !disabled && text.trim() !== '';

  const send = () => {
    onSend(text);
    setText('');
  };

  return (
    <View style={[styles.row, { borderTopColor: colors.border, backgroundColor: colors.surface }]}>
      <TextInput
        accessibilityLabel={strings.chat.inputLabel}
        placeholder={strings.chat.inputPlaceholder}
        placeholderTextColor={colors.textMuted}
        value={text}
        onChangeText={setText}
        editable={!disabled}
        multiline
        style={[
          styles.input,
          { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
        ]}
      />
      {isGenerating ? (
        <Button label={strings.chat.stop} variant="danger" onPress={onStop} />
      ) : (
        <Button label={strings.chat.send} onPress={send} disabled={!canSend} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    padding: spacing.md,
    borderTopWidth: 1,
  },
  input: {
    flex: 1,
    minHeight: minTouchSize,
    maxHeight: 120,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: fontSize.body,
  },
});
