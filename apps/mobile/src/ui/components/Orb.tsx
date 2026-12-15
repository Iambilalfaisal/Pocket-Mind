import { Animated, StyleSheet, View } from 'react-native';

import { motion } from '../motion/motion';
import { useLoopValue } from '../motion/useLoopValue';
import { useReducedMotion } from '../motion/useReducedMotion';
import { useTheme } from '../theme/useTheme';

export type OrbState = 'off' | 'idle' | 'thinking';

type OrbProps = {
  state: OrbState;
  size?: number;
};

const RINGS = [0, 1, 2] as const;

/** The app's signature light: dim with no model, breathing when ready, pulsing while it thinks. */
export function Orb({ state, size = 132 }: OrbProps) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const pulse = useLoopValue(
    state === 'thinking' ? motion.think : motion.breathe,
    state !== 'off' && !reduced,
  );
  const coreSize = size * 0.46;

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.box, { width: size, height: size, opacity: state === 'off' ? 0.4 : 1 }]}
    >
      {RINGS.map((index) => (
        <Animated.View
          key={index}
          style={[
            styles.ring,
            {
              borderColor: index === 1 ? colors.secondary : colors.primary,
              transform: [
                {
                  scale: pulse.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.62 + index * 0.17, 0.74 + index * 0.2],
                  }),
                },
              ],
              opacity: pulse.interpolate({
                inputRange: [0, 1],
                outputRange: [0.5 - index * 0.14, 0.18 - index * 0.04],
              }),
            },
          ]}
        />
      ))}
      <Animated.View
        style={[
          styles.core,
          {
            width: coreSize,
            height: coreSize,
            borderRadius: coreSize / 2,
            backgroundColor: colors.primary,
            shadowColor: colors.primary,
            transform: [
              { scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1.06] }) },
            ],
          },
        ]}
      >
        <View
          style={[
            styles.highlight,
            { width: coreSize * 0.34, height: coreSize * 0.34, borderRadius: coreSize },
          ]}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center' },
  ring: {
    ...StyleSheet.absoluteFill,
    borderRadius: 999,
    borderWidth: 1.5,
  },
  core: {
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    padding: 9,
    shadowOpacity: 0.9,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 0 },
    elevation: 12,
  },
  highlight: { backgroundColor: 'rgba(255,255,255,0.35)' },
});
