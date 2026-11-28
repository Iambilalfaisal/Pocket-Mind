import { useRef } from 'react';
import { FlatList, StyleSheet, Text } from 'react-native';

import { fontSize, spacing, useTheme } from '@/ui';

import type { ChatItem } from '../chat.types';
import { MessageBubble } from './MessageBubble';

type MessageListProps = {
  messages: ChatItem[];
  emptyText: string;
};

export function MessageList({ messages, emptyText }: MessageListProps) {
  const { colors } = useTheme();
  const listRef = useRef<FlatList<ChatItem>>(null);

  return (
    <FlatList
      ref={listRef}
      data={messages}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <MessageBubble item={item} />}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
      ListEmptyComponent={
        <Text style={[styles.empty, { color: colors.textMuted }]}>{emptyText}</Text>
      }
    />
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, padding: spacing.lg },
  empty: { fontSize: fontSize.body, textAlign: 'center', marginTop: spacing.xl },
});
