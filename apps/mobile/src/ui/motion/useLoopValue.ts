import { useEffect, useState } from 'react';
import { Animated, Easing } from 'react-native';

/**
 * A value that eases 0 -> 1 -> 0 forever (native driver, so it never blocks the JS thread).
 * Stays at 0 while `enabled` is false.
 */
export function useLoopValue(durationMs: number, enabled: boolean): Animated.Value {
  const [value] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!enabled) {
      value.setValue(0);
      return;
    }
    const half = (toValue: number) =>
      Animated.timing(value, {
        toValue,
        duration: durationMs / 2,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      });
    const loop = Animated.loop(Animated.sequence([half(1), half(0)]));
    loop.start();
    return () => loop.stop();
  }, [value, durationMs, enabled]);
  return value;
}
