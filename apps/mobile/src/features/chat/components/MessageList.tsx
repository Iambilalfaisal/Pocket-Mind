import { useRef } from 'react';
import { FlatList, StyleSheet, Text } from 'react-native';

import { FadeInView, Orb, fontSize, spacing, useTheme } from '@/ui';
import type { OrbState } from '@/ui';

import type { ChatItem } from '../chat.types';
import { MessageBubble } from './MessageBubble';

type MessageListProps = {
  messages: ChatItem[];
  emptyText: string;
  /** The orb above the empty-state text: pulses while the model is generating. */
  orbState: OrbState;
};

/** Only the newest messages slide in; older ones that scroll back into view just appear. */
const ANIMATED_TAIL = 2;

export function MessageList({ messages, emptyText, orbState }: MessageListProps) {
  const { colors } = useTheme();
  const listRef = useRef<FlatList<ChatItem>>(null);

  return (
    <FlatList
      ref={listRef}
      data={messages}
      keyExtractor={(item) => item.id}
      renderItem={({ item, index }) => (
        <MessageBubble item={item} animate={index >= messages.length - ANIMATED_TAIL} />
      )}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
      ListEmptyComponent={
        <FadeInView style={styles.empty}>
          <Orb state={orbState} />
          <Text style={[styles.emptyText, { color: colors.textMuted }]}>{emptyText}</Text>
        </FadeInView>
      }
    />
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, padding: spacing.lg },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.lg },
  emptyText: { fontSize: fontSize.body, textAlign: 'center', maxWidth: 280, lineHeight: 23 },
});
