import { useState } from 'react';
import { Animated } from 'react-native';

/** Spring scale for press feedback: spread `handlers` on a Pressable and apply `scale` to what it wraps. */
export function usePressScale(pressedScale = 0.96) {
  const [scale] = useState(() => new Animated.Value(1));
  const springTo = (toValue: number) =>
    Animated.spring(scale, { toValue, friction: 7, tension: 220, useNativeDriver: true }).start();
  return {
    scale,
    handlers: { onPressIn: () => springTo(pressedScale), onPressOut: () => springTo(1) },
  };
}
