import { Animated, StyleSheet, Text, View } from 'react-native';

import type { ModelCatalogEntry } from '@/core/models';
import { strings } from '@/i18n';
import {
  Badge,
  Button,
  FadeInView,
  ProgressBar,
  fontSize,
  monoFont,
  motion,
  radius,
  spacing,
  staggerDelay,
  useLoopValue,
  useReducedMotion,
  useTheme,
} from '@/ui';

import { formatBytes } from '../formatBytes';
import type { ModelStatus } from '../models.types';

type ModelRowProps = {
  model: ModelCatalogEntry;
  status: ModelStatus;
  /** Position in the list, so the cards appear one after another. */
  index: number;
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
const statusTone = {
  notDownloaded: 'neutral',
  downloading: 'active',
  downloaded: 'neutral',
  loading: 'active',
  ready: 'success',
} as const;

export function ModelRow({
  model,
  status,
  index,
  progress,
  busy,
  onDownload,
  onCancel,
  onDelete,
  onUse,
}: ModelRowProps) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const name = model.displayName;
  const onDisk = status === 'downloaded' || status === 'ready' || status === 'loading';
  const isReady = status === 'ready';
  // The ready model's border breathes, so the one in use stands out in the list.
  const glow = useLoopValue(motion.breathe, isReady && !reduced);

  return (
    <FadeInView delayMs={staggerDelay(index)}>
      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.surface,
            borderColor: isReady ? colors.primary : colors.border,
          },
        ]}
      >
        {isReady && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.glow,
              {
                borderColor: colors.primary,
                shadowColor: colors.primary,
                opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.25, 1] }),
              },
            ]}
          />
        )}
        <View style={styles.header}>
          <Text style={[styles.name, { color: colors.text }]}>{name}</Text>
          <Badge
            label={statusLabel[status]}
            tone={statusTone[status]}
            dot={isReady || status === 'downloading' || status === 'loading'}
          />
        </View>
        <Text style={[styles.meta, { color: colors.textMuted }]}>
          {formatBytes(model.sizeBytes)} · {model.quantization} · {t.licenseLabel(model.license)}
        </Text>

        {status === 'downloading' && (
          <View style={styles.progress}>
            <ProgressBar progress={progress} accessibilityLabel={t.a11y.progress(name)} />
            <Text style={[styles.percent, { color: colors.primary }]}>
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
    </FadeInView>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.sm },
  glow: {
    ...StyleSheet.absoluteFill,
    borderRadius: radius.lg,
    borderWidth: 2,
    shadowOpacity: 0.8,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 0 },
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: fontSize.title, fontWeight: '700', flexShrink: 1, marginRight: spacing.sm },
  meta: { fontSize: fontSize.small, fontFamily: monoFont },
  progress: { gap: spacing.xs },
  percent: { fontSize: fontSize.small, fontWeight: '700', fontFamily: monoFont },
  actions: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
});
