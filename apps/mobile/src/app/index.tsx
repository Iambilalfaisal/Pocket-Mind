import Constants from 'expo-constants';
import { Link } from 'expo-router';
import { StyleSheet, Text } from 'react-native';

import { strings } from '@/i18n';
import { Screen, fontSize, spacing, useTheme } from '@/ui';

// Temporary home screen: replaced by the chat screen in the next change.
export default function IndexRoute() {
  const { colors } = useTheme();
  return (
    <Screen>
      <Text style={[styles.title, { color: colors.text }]}>{strings.app.name}</Text>
      <Text style={{ color: colors.textMuted }}>v{Constants.expoConfig?.version}</Text>
      <Link href="/models" style={[styles.link, { color: colors.primary }]}>
        {strings.nav.models}
      </Link>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: fontSize.title, fontWeight: '600' },
  link: { fontSize: fontSize.body, marginTop: spacing.lg },
});
