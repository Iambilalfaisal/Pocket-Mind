import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { modelCatalog } from '@/core/models';
import { strings } from '@/i18n';
import { Button, ErrorBanner, Orb, Screen, ScreenHeader, fontSize, spacing, useTheme } from '@/ui';
import type { OrbState } from '@/ui';

import { useModelsStore } from '../hooks/useModelsStore';
import { getModelStatus } from '../modelStatus';
import { ModelRow } from './ModelRow';

const t = strings.models;

export function ModelsScreen() {
  const { colors } = useTheme();
  const state = useModelsStore();
  const busy = state.downloadingId !== null || state.loadingId !== null;
  const orbState: OrbState =
    state.loadingId !== null ? 'thinking' : state.loadedId !== null ? 'idle' : 'off';

  return (
    <Screen flush>
      <ScreenHeader title={strings.nav.models} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <Orb state={orbState} size={84} />
          <View style={styles.heroText}>
            <Text style={[styles.intro, { color: colors.text }]}>{t.intro}</Text>
            <Text style={[styles.hint, { color: colors.textMuted }]}>{t.keepAppOpen}</Text>
          </View>
        </View>

        {state.error && (
          <>
            <ErrorBanner
              message={state.error.userMessage}
              code={state.error.code}
              codeLabel={strings.errors.codeLabel}
            />
            <Button
              label={strings.errors.dismiss}
              variant="secondary"
              onPress={state.dismissError}
            />
          </>
        )}

        {modelCatalog.map((model, index) => (
          <ModelRow
            key={model.id}
            model={model}
            index={index}
            status={getModelStatus(model.id, state)}
            progress={state.downloadProgress}
            busy={busy}
            onDownload={() => void state.download(model)}
            onCancel={() => void state.cancelDownload()}
            onDelete={() => void state.remove(model)}
            onUse={() => void state.select(model)}
          />
        ))}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.md },
  hero: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  heroText: { flex: 1, gap: spacing.xs },
  intro: { fontSize: fontSize.body, fontWeight: '600' },
  hint: { fontSize: fontSize.small },
});
