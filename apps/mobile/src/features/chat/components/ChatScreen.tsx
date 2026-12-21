import { useRouter } from 'expo-router';
import { KeyboardAvoidingView, Platform, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { OfflineBadge } from '@/features/connectivity';
import { useModelsStore } from '@/features/models';
import { strings } from '@/i18n';
import type { ChatMode } from '@/prompts';
import {
  Button,
  ErrorBanner,
  Orb,
  SCREEN_HEADER_HEIGHT,
  Screen,
  ScreenHeader,
  SegmentedControl,
  fontSize,
  spacing,
  useTheme,
} from '@/ui';

import { useChatStore } from '../hooks/useChatStore';
import { useRestoreChat } from '../hooks/useRestoreChat';
import { useStopOnBackground } from '../hooks/useStopOnBackground';
import { useStopOnMemoryWarning } from '../hooks/useStopOnMemoryWarning';
import { Composer } from './Composer';
import { MessageList } from './MessageList';
import { StatsBar } from './StatsBar';

const t = strings.chat;
const modes: { value: ChatMode; label: string; accessibilityLabel: string }[] = [
  { value: 'coach', label: t.modeCoach, accessibilityLabel: t.a11y.mode(t.modeCoach) },
  { value: 'general', label: t.modeGeneral, accessibilityLabel: t.a11y.mode(t.modeGeneral) },
];

export function ChatScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const chat = useChatStore();
  const hasModel = useModelsStore((state) => state.loadedId !== null);
  useRestoreChat();
  useStopOnBackground();
  useStopOnMemoryWarning();

  return (
    <Screen flush>
      <ScreenHeader title={strings.nav.coach} right={<OfflineBadge />} />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={insets.top + SCREEN_HEADER_HEIGHT}
      >
        <View style={styles.toolbar}>
          <SegmentedControl
            options={modes}
            value={chat.mode}
            disabled={chat.isGenerating}
            onChange={chat.setMode}
          />
          <View style={[styles.row, styles.spread]}>
            <View style={styles.row}>
              <Switch
                accessibilityLabel={t.readAloud}
                value={chat.readAloud}
                onValueChange={chat.setReadAloud}
                trackColor={{ true: colors.primary }}
              />
              <Text style={[styles.small, { color: colors.textMuted }]}>{t.readAloud}</Text>
            </View>
            {chat.messages.length > 0 && (
              <Button
                label={t.newChat}
                variant="secondary"
                onPress={() => void chat.clear()}
                disabled={chat.isGenerating}
              />
            )}
          </View>
        </View>

        {chat.error && (
          <View style={styles.banner}>
            <ErrorBanner
              message={chat.error.userMessage}
              code={chat.error.code}
              codeLabel={strings.errors.codeLabel}
            />
            <Button
              label={strings.errors.dismiss}
              variant="secondary"
              onPress={chat.dismissError}
            />
          </View>
        )}

        {hasModel ? (
          <MessageList
            messages={chat.messages}
            emptyText={chat.mode === 'coach' ? t.emptyCoach : t.emptyGeneral}
            orbState={chat.isGenerating ? 'thinking' : 'idle'}
          />
        ) : (
          <View style={styles.noModel}>
            <Orb state="off" />
            <Text style={[styles.title, { color: colors.text }]}>{t.noModelTitle}</Text>
            <Text style={[styles.label, { color: colors.textMuted }]}>{t.noModelBody}</Text>
            <Button label={t.openModels} onPress={() => router.push('/models')} />
          </View>
        )}

        {chat.stats && <StatsBar stats={chat.stats} />}
        <Composer
          isGenerating={chat.isGenerating}
          disabled={!hasModel}
          onSend={(text) => void chat.send(text)}
          onStop={() => void chat.stop()}
        />
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  toolbar: { padding: spacing.md, gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  spread: { justifyContent: 'space-between' },
  small: { fontSize: fontSize.small },
  banner: { paddingHorizontal: spacing.md, gap: spacing.sm },
  noModel: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  title: { fontSize: fontSize.title, fontWeight: '600' },
  label: { fontSize: fontSize.body },
});
