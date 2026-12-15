import { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import type { LayoutChangeEvent } from 'react-native';

import { fontSize, minTouchSize, radius } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';

type Option<T extends string> = { value: T; label: string; accessibilityLabel?: string };

type SegmentedControlProps<T extends string> = {
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
};

const PADDING = 4;

/** Pill switch whose glowing thumb slides to the chosen option. */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  disabled = false,
}: SegmentedControlProps<T>) {
  const { colors } = useTheme();
  const [segmentWidth, setSegmentWidth] = useState(0);
  const [offset] = useState(() => new Animated.Value(0));
  const index = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );

  const onLayout = ({ nativeEvent }: LayoutChangeEvent) => {
    const width = (nativeEvent.layout.width - PADDING * 2) / options.length;
    offset.setValue(index * width);
    setSegmentWidth(width);
  };

  useEffect(() => {
    const animation = Animated.spring(offset, {
      toValue: index * segmentWidth,
      friction: 8,
      tension: 160,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [offset, index, segmentWidth]);

  return (
    <View
      onLayout={onLayout}
      style={[
        styles.track,
        { backgroundColor: colors.surfaceRaised, borderColor: colors.border },
        disabled && styles.disabled,
      ]}
    >
      <Animated.View
        style={[
          styles.thumb,
          {
            width: segmentWidth,
            backgroundColor: colors.primary,
            shadowColor: colors.primary,
            transform: [{ translateX: offset }],
          },
        ]}
      />
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityLabel={option.accessibilityLabel ?? option.label}
            accessibilityState={{ selected, disabled }}
            disabled={disabled}
            onPress={() => onChange(option.value)}
            style={styles.option}
          >
            <Text
              style={[styles.label, { color: selected ? colors.primaryText : colors.textMuted }]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    padding: PADDING,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  thumb: {
    position: 'absolute',
    top: PADDING,
    bottom: PADDING,
    left: PADDING,
    borderRadius: radius.pill,
    shadowOpacity: 0.6,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
  },
  option: {
    flex: 1,
    minHeight: minTouchSize - PADDING,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontSize: fontSize.body, fontWeight: '700' },
  disabled: { opacity: 0.5 },
});
