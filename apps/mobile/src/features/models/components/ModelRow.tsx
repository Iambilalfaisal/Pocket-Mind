import { StyleSheet, Text, View } from 'react-native';

import type { ModelCatalogEntry } from '@/core/models';
import { strings } from '@/i18n';
import { Badge, Button, ProgressBar, fontSize, radius, spacing, useTheme } from '@/ui';

import { formatBytes } from '../formatBytes';
import type { ModelStatus } from '../models.types';

type ModelRowProps = {
  model: ModelCatalogEntry;
  status: ModelStatus;
  /** 0 to 1; only used while downloading. */
  progress: number;
  /** Another download or load is running, so actions here are disabled. */
  busy: boolean;
  onDownload: () => void;
  onCancel: () => void;
  onDelete: () => void;
  onUse: () => void;
};

const t = strings.models;
const statusLabel: Record<ModelStatus, string> = {
  notDownloaded: t.status.notDownloaded,
  downloading: t.status.downloading,
  downloaded: t.status.downloaded,
  loading: t.status.loading,
  ready: t.status.ready,
};

export function ModelRow({
  model,
  status,
  progress,
  busy,
  onDownload,
  onCancel,
  onDelete,
  onUse,
}: ModelRowProps) {
  const { colors } = useTheme();
  const name = model.displayName;
  const onDisk = status === 'downloaded' || status === 'ready' || status === 'loading';

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.header}>
        <Text style={[styles.name, { color: colors.text }]}>{name}</Text>
        <Badge label={statusLabel[status]} tone={status === 'ready' ? 'success' : 'neutral'} />
      </View>
      <Text style={[styles.meta, { color: colors.textMuted }]}>
        {formatBytes(model.sizeBytes)} · {model.quantization} · {t.licenseLabel(model.license)}
      </Text>

      {status === 'downloading' && (
        <View style={styles.progress}>
          <ProgressBar progress={progress} accessibilityLabel={t.a11y.progress(name)} />
          <Text style={[styles.meta, { color: colors.textMuted }]}>
            {t.downloadingPercent(Math.round(progress * 100))}
          </Text>
        </View>
      )}

      <View style={styles.actions}>
        {status === 'notDownloaded' && (
          <Button
            label={t.download}
            accessibilityLabel={t.a11y.download(name)}
            onPress={onDownload}
            disabled={busy}
          />
        )}
        {status === 'downloading' && (
          <Button
            label={t.cancel}
            accessibilityLabel={t.a11y.cancel(name)}
            variant="secondary"
            onPress={onCancel}
          />
        )}
        {status === 'downloaded' && (
          <Button
            label={t.use}
            accessibilityLabel={t.a11y.use(name)}
            onPress={onUse}
            disabled={busy}
          />
        )}
        {onDisk && status !== 'loading' && (
          <Button
            label={t.delete}
            accessibilityLabel={t.a11y.delete(name)}
            variant="danger"
            onPress={onDelete}
            disabled={busy}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: radius.md, padding: spacing.lg, gap: spacing.sm },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: fontSize.body, fontWeight: '600', flexShrink: 1, marginRight: spacing.sm },
  meta: { fontSize: fontSize.small },
  progress: { gap: spacing.xs },
  actions: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
});
