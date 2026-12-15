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
  fontSize,
  spacing,
  useTheme,
} from '@/ui';

import { useChatStore } from '../hooks/useChatStore';
import { useRestoreChat } from '../hooks/useRestoreChat';
import { useStopOnBackground } from '../hooks/useStopOnBackground';
import { Composer } from './Composer';
import { MessageList } from './MessageList';
import { StatsBar } from './StatsBar';

const t = strings.chat;
const modes: { mode: ChatMode; label: string }[] = [
  { mode: 'coach', label: t.modeCoach },
  { mode: 'general', label: t.modeGeneral },
];

export function ChatScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const chat = useChatStore();
  const hasModel = useModelsStore((state) => state.loadedId !== null);
  useRestoreChat();
  useStopOnBackground();

  return (
    <Screen flush>
      <ScreenHeader title={strings.nav.coach} right={<OfflineBadge />} />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={insets.top + SCREEN_HEADER_HEIGHT}
      >
        <View style={styles.toolbar}>
          <View style={styles.modes}>
            {modes.map(({ mode, label }) => (
              <Button
                key={mode}
                label={label}
                accessibilityLabel={t.a11y.mode(label)}
                variant={chat.mode === mode ? 'primary' : 'secondary'}
                selected={chat.mode === mode}
                disabled={chat.isGenerating}
                onPress={() => chat.setMode(mode)}
              />
            ))}
          </View>
          <View style={styles.row}>
            <Text style={[styles.label, { color: colors.text }]}>{t.readAloud}</Text>
            <Switch
              accessibilityLabel={t.readAloud}
              value={chat.readAloud}
              onValueChange={chat.setReadAloud}
            />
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
  modes: { flexDirection: 'row', gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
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
