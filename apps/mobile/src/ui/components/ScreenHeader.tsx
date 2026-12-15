import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { fontSize, spacing } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';

/** Height of the header row, for screens that need to offset the keyboard by it. */
export const SCREEN_HEADER_HEIGHT = 56;

type ScreenHeaderProps = {
  title: string;
  /** Small item on the right, e.g. a status chip. */
  right?: ReactNode;
};

export function ScreenHeader({ title, right }: ScreenHeaderProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      <Text accessibilityRole="header" style={[styles.title, { color: colors.text }]}>
        {title}
      </Text>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    height: SCREEN_HEADER_HEIGHT,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: { fontSize: fontSize.display, fontWeight: '800', letterSpacing: -0.5 },
});
