import { StyleSheet, Text } from 'react-native';

import type { GenerationStats } from '@/core/metrics';
import { strings } from '@/i18n';
import { fontSize, spacing, useTheme } from '@/ui';

type StatsBarProps = { stats: GenerationStats };

const seconds = (milliseconds: number) => strings.chat.seconds(milliseconds / 1000);

export function StatsBar({ stats }: StatsBarProps) {
  const { colors } = useTheme();
  return (
    <Text style={[styles.text, { color: colors.textMuted }]}>
      {strings.chat.stats(
        stats.modelId,
        seconds(stats.loadMs),
        stats.timeToFirstTokenMs === null ? '-' : seconds(stats.timeToFirstTokenMs),
        stats.tokensPerSecond.toFixed(1),
      )}
    </Text>
  );
}

const styles = StyleSheet.create({
  text: { fontSize: fontSize.small, paddingHorizontal: spacing.lg, paddingVertical: spacing.xs },
});
