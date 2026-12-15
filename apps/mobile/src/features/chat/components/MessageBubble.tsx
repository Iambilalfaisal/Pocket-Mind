import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { strings } from '@/i18n';
import { FadeInView, TypingDots, fontSize, radius, spacing, useTheme } from '@/ui';

import type { ChatItem } from '../chat.types';

type MessageBubbleProps = {
  item: ChatItem;
  /** Slide in when it appears; false for older messages that scroll back into view. */
  animate: boolean;
};

function MessageBubbleView({ item, animate }: MessageBubbleProps) {
  const { colors } = useTheme();
  const isUser = item.role === 'user';
  const isThinking = item.text === '' && item.streaming;
  const speaker = isUser ? strings.chat.you : strings.chat.coach;

  return (
    <FadeInView animate={animate} style={isUser ? styles.userSide : styles.assistantSide}>
      <View
        accessible
        accessibilityLabel={strings.chat.a11y.message(speaker, isThinking ? '' : item.text)}
        style={[
          styles.bubble,
          isUser
            ? [styles.user, { backgroundColor: colors.secondary, shadowColor: colors.secondary }]
            : [
                styles.assistant,
                { backgroundColor: colors.surfaceRaised, borderColor: colors.border },
              ],
        ]}
      >
        {!isUser && <View style={[styles.accent, { backgroundColor: colors.primary }]} />}
        {isThinking ? (
          <TypingDots />
        ) : (
          <Text style={[styles.text, { color: isUser ? '#FFFFFF' : colors.text }]} selectable>
            {item.text}
          </Text>
        )}
      </View>
    </FadeInView>
  );
}

/** Memoised so that streaming into one bubble does not re-render the others. */
export const MessageBubble = memo(MessageBubbleView);

const styles = StyleSheet.create({
  userSide: { alignSelf: 'flex-end', maxWidth: '85%' },
  assistantSide: { alignSelf: 'flex-start', maxWidth: '85%' },
  bubble: {
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    marginVertical: spacing.xs,
    overflow: 'hidden',
  },
  user: {
    borderBottomRightRadius: spacing.xs,
    shadowOpacity: 0.45,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 2 },
  },
  assistant: { borderWidth: 1, borderBottomLeftRadius: spacing.xs, paddingLeft: spacing.lg + 3 },
  accent: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 3 },
  text: { fontSize: fontSize.body, lineHeight: 23 },
});
