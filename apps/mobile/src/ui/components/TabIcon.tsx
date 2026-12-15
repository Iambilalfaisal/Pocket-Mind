import { useEffect, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import type { ColorValue } from 'react-native';

import { useReducedMotion } from '../motion/useReducedMotion';
import { monoFont } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';

export type TabIconName = 'coach' | 'models' | 'diagnostics';

type TabIconProps = {
  name: TabIconName;
  focused: boolean;
  color: ColorValue;
};

/** Drawn from plain views, because the native set has no icon font or SVG library. */
function Glyph({ name, color }: { name: TabIconName; color: ColorValue }) {
  if (name === 'coach') {
    return (
      <View style={[styles.bubble, { borderColor: color }]}>
        <View style={[styles.bubbleLine, { backgroundColor: color, width: 10 }]} />
        <View style={[styles.bubbleLine, { backgroundColor: color, width: 6 }]} />
      </View>
    );
  }
  if (name === 'models') {
    return (
      <View style={styles.layers}>
        {[20, 14, 20].map((width, index) => (
          <View key={index} style={[styles.layer, { backgroundColor: color, width }]} />
        ))}
      </View>
    );
  }
  return <Text style={[styles.prompt, { color }]}>{'>_'}</Text>;
}

/** Tab icon that springs up and lights an indicator when its tab is selected. */
export function TabIcon({ name, focused, color }: TabIconProps) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const [progress] = useState(() => new Animated.Value(focused ? 1 : 0));

  useEffect(() => {
    const animation = Animated.spring(progress, {
      toValue: focused ? 1 : 0,
      friction: 6,
      tension: 140,
      useNativeDriver: true,
      ...(reduced ? { duration: 0 } : null),
    });
    animation.start();
    return () => animation.stop();
  }, [progress, focused, reduced]);

  return (
    <View style={styles.box}>
      <Animated.View
        style={[
          styles.indicator,
          {
            backgroundColor: colors.primary,
            shadowColor: colors.primary,
            opacity: progress,
            transform: [{ scaleX: progress }],
          },
        ]}
      />
      <Animated.View
        style={{
          transform: [
            { scale: progress.interpolate({ inputRange: [0, 1], outputRange: [1, 1.18] }) },
            { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [0, -1] }) },
          ],
        }}
      >
        <Glyph name={name} color={color} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: 44, height: 28, alignItems: 'center', justifyContent: 'flex-end' },
  indicator: {
    position: 'absolute',
    top: -6,
    width: 22,
    height: 3,
    borderRadius: 2,
    shadowOpacity: 0.9,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 },
  },
  bubble: {
    width: 22,
    height: 18,
    borderWidth: 2,
    borderRadius: 7,
    paddingLeft: 3,
    justifyContent: 'center',
    gap: 2,
  },
  bubbleLine: { height: 2, borderRadius: 1 },
  layers: { alignItems: 'center', gap: 3 },
  layer: { height: 4, borderRadius: 2 },
  prompt: { fontFamily: monoFont, fontSize: 15, fontWeight: '800' },
});
