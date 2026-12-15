import { ScrollView, StyleSheet, Text } from 'react-native';

import { modelCatalog } from '@/core/models';
import { strings } from '@/i18n';
import { Button, ErrorBanner, Screen, ScreenHeader, fontSize, spacing, useTheme } from '@/ui';

import { useModelsStore } from '../hooks/useModelsStore';
import { getModelStatus } from '../modelStatus';
import { ModelRow } from './ModelRow';

const t = strings.models;

export function ModelsScreen() {
  const { colors } = useTheme();
  const state = useModelsStore();
  const busy = state.downloadingId !== null || state.loadingId !== null;

  return (
    <Screen flush>
      <ScreenHeader title={strings.nav.models} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.intro, { color: colors.textMuted }]}>{t.intro}</Text>
        <Text style={[styles.intro, { color: colors.textMuted }]}>{t.keepAppOpen}</Text>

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

        {modelCatalog.map((model) => (
          <ModelRow
            key={model.id}
            model={model}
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
  intro: { fontSize: fontSize.body },
});
