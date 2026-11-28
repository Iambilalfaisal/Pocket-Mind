import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { strings } from '@/i18n';
import { fontSize, radius, spacing, useTheme } from '@/ui';

import type { ChatItem } from '../chat.types';

const STREAMING_PLACEHOLDER = '…';

type MessageBubbleProps = { item: ChatItem };

function MessageBubbleView({ item }: MessageBubbleProps) {
  const { colors } = useTheme();
  const isUser = item.role === 'user';
  const text = item.text === '' && item.streaming ? STREAMING_PLACEHOLDER : item.text;
  const speaker = isUser ? strings.chat.you : strings.chat.coach;

  return (
    <View
      accessible
      accessibilityLabel={strings.chat.a11y.message(speaker, text)}
      style={[
        styles.bubble,
        isUser ? styles.user : styles.assistant,
        { backgroundColor: isUser ? colors.primary : colors.surface, borderColor: colors.border },
      ]}
    >
      <Text style={[styles.text, { color: isUser ? colors.primaryText : colors.text }]} selectable>
        {text}
      </Text>
    </View>
  );
}

/** Memoised so that streaming into one bubble does not re-render the others. */
export const MessageBubble = memo(MessageBubbleView);

const styles = StyleSheet.create({
  bubble: {
    maxWidth: '85%',
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginVertical: spacing.xs,
  },
  user: { alignSelf: 'flex-end' },
  assistant: { alignSelf: 'flex-start' },
  text: { fontSize: fontSize.body },
});
