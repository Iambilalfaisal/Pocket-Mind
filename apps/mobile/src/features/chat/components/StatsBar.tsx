import { StyleSheet, Text, View } from 'react-native';

import type { GenerationStats } from '@/core/metrics';
import { strings } from '@/i18n';
import { monoFont, radius, spacing, useTheme } from '@/ui';

type StatsBarProps = { stats: GenerationStats };

const seconds = (milliseconds: number) => strings.chat.seconds(milliseconds / 1000);

/** The numbers for the latest reply, as a small monospace chip. */
export function StatsBar({ stats }: StatsBarProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      <View
        style={[styles.chip, { backgroundColor: colors.surfaceRaised, borderColor: colors.border }]}
      >
        <Text style={[styles.text, { color: colors.textMuted }]}>
          {strings.chat.stats(
            stats.modelId,
            seconds(stats.loadMs),
            stats.timeToFirstTokenMs === null ? '-' : seconds(stats.timeToFirstTokenMs),
            stats.tokensPerSecond.toFixed(1),
          )}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { paddingHorizontal: spacing.lg, paddingVertical: spacing.xs },
  chip: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  text: { fontFamily: monoFont, fontSize: 11 },
});
