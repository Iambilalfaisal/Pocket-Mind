import { StyleSheet, View } from 'react-native';

import { useTheme } from '../theme/useTheme';

const LAYERS = [1, 0.74, 0.5, 0.28] as const;

/** A soft light made of stacked translucent circles (no gradient library needed). */
function Glow({ color, size, style }: { color: string; size: number; style: object }) {
  return (
    <View style={[styles.glow, { width: size, height: size }, style]}>
      {LAYERS.map((scale) => (
        <View
          key={scale}
          style={[
            styles.layer,
            {
              width: size * scale,
              height: size * scale,
              borderRadius: size,
              backgroundColor: color,
            },
          ]}
        />
      ))}
    </View>
  );
}

/** Cyan light top-left, violet bottom-right, behind everything on a screen. */
export function AuroraBackground() {
  const { colors, isDark } = useTheme();
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Glow
        color={colors.primary}
        size={380}
        style={{ top: -170, left: -150, opacity: isDark ? 0.07 : 0.05 }}
      />
      <Glow
        color={colors.secondary}
        size={360}
        style={{ bottom: -150, right: -150, opacity: isDark ? 0.08 : 0.05 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  glow: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  layer: { position: 'absolute' },
});
