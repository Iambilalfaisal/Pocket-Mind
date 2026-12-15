import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

import { useReducedMotion } from '../motion/useReducedMotion';
import { useTheme } from '../theme/useTheme';

const DOT_COUNT = 3;
const STEP_MS = 160;
const BEAT_MS = 300;
const DIM = 0.3;

/** Three dots that pulse in turn: "the coach is thinking". */
export function TypingDots() {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const [dots] = useState(() => Array.from({ length: DOT_COUNT }, () => new Animated.Value(DIM)));

  useEffect(() => {
    if (reduced) {
      dots.forEach((dot) => dot.setValue(0.7));
      return;
    }
    const beat = (dot: Animated.Value, toValue: number) =>
      Animated.timing(dot, {
        toValue,
        duration: BEAT_MS,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      });
    const loops = dots.map((dot, index) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(index * STEP_MS),
          beat(dot, 1),
          beat(dot, DIM),
          Animated.delay((DOT_COUNT - 1 - index) * STEP_MS),
        ]),
      ),
    );
    loops.forEach((loop) => loop.start());
    return () => loops.forEach((loop) => loop.stop());
  }, [dots, reduced]);

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.row}
    >
      {dots.map((dot, index) => (
        <Animated.View
          key={index}
          style={[
            styles.dot,
            {
              backgroundColor: colors.primary,
              opacity: dot,
              transform: [
                { scale: dot.interpolate({ inputRange: [DIM, 1], outputRange: [0.7, 1.15] }) },
              ],
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 6, height: 22, alignItems: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4 },
});
