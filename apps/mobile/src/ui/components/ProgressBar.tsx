import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import type { LayoutChangeEvent } from 'react-native';

import { motion } from '../motion/motion';
import { useLoopValue } from '../motion/useLoopValue';
import { useReducedMotion } from '../motion/useReducedMotion';
import { radius } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';

type ProgressBarProps = {
  /** 0 to 1. */
  progress: number;
  accessibilityLabel: string;
};

const SHIMMER_WIDTH = 48;
const SHIMMER_MS = 1600;

/** Glowing bar whose fill glides to each new value and carries a light sweeping along it. */
export function ProgressBar({ progress, accessibilityLabel }: ProgressBarProps) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const clamped = Math.min(1, Math.max(0, progress));
  const [trackWidth, setTrackWidth] = useState(0);
  const [fill] = useState(() => new Animated.Value(0));
  const sweep = useLoopValue(SHIMMER_MS, !reduced && clamped > 0 && clamped < 1);

  useEffect(() => {
    const animation = Animated.timing(fill, {
      toValue: clamped * trackWidth,
      duration: reduced ? 0 : motion.normal,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [fill, clamped, trackWidth, reduced]);

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100) }}
      onLayout={({ nativeEvent }: LayoutChangeEvent) => setTrackWidth(nativeEvent.layout.width)}
      style={[styles.track, { backgroundColor: colors.surfaceRaised, borderColor: colors.border }]}
    >
      <Animated.View
        style={[
          styles.fill,
          { width: fill, backgroundColor: colors.primary, shadowColor: colors.primary },
        ]}
      >
        <Animated.View
          style={[
            styles.shimmer,
            {
              transform: [
                {
                  translateX: sweep.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-SHIMMER_WIDTH, Math.max(trackWidth, SHIMMER_WIDTH)],
                  }),
                },
              ],
            },
          ]}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 10, borderRadius: radius.pill, borderWidth: 1, overflow: 'hidden' },
  fill: {
    height: '100%',
    borderRadius: radius.pill,
    overflow: 'hidden',
    shadowOpacity: 0.8,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
  shimmer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: SHIMMER_WIDTH,
    backgroundColor: 'rgba(255,255,255,0.45)',
  },
});
