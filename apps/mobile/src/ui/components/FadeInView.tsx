import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Animated, Easing } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';

import { motion } from '../motion/motion';
import { useReducedMotion } from '../motion/useReducedMotion';

type FadeInViewProps = {
  children: ReactNode;
  /** Wait this long before starting, e.g. `staggerDelay(index)` for list items. */
  delayMs?: number;
  /** Set false to show the content at once, e.g. for items that were already on screen. */
  animate?: boolean;
  style?: StyleProp<ViewStyle>;
};

const RISE_PX = 14;

/** Fades in and rises a little when it first appears. */
export function FadeInView({ children, delayMs = 0, animate = true, style }: FadeInViewProps) {
  const reducedMotion = useReducedMotion();
  const reduced = reducedMotion || !animate;
  const [progress] = useState(() => new Animated.Value(reduced ? 1 : 0));

  useEffect(() => {
    if (reduced) {
      progress.setValue(1);
      return;
    }
    const animation = Animated.timing(progress, {
      toValue: 1,
      delay: delayMs,
      duration: motion.normal,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [progress, delayMs, reduced]);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: progress,
          transform: [
            { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [RISE_PX, 0] }) },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
