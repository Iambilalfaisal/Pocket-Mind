import { StyleSheet, View } from 'react-native';

import { radius } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';

type ProgressBarProps = {
  /** 0 to 1. */
  progress: number;
  accessibilityLabel: string;
};

export function ProgressBar({ progress, accessibilityLabel }: ProgressBarProps) {
  const { colors } = useTheme();
  const clamped = Math.min(1, Math.max(0, progress));

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100) }}
      style={[styles.track, { backgroundColor: colors.border }]}
    >
      <View
        style={[styles.fill, { backgroundColor: colors.primary, width: `${clamped * 100}%` }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 8, borderRadius: radius.pill, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill },
});
