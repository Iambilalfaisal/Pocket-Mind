import { FlatList, StyleSheet, Text, View } from 'react-native';

import { strings } from '@/i18n';
import {
  Button,
  ErrorBanner,
  FadeInView,
  Screen,
  ScreenHeader,
  fontSize,
  monoFont,
  radius,
  spacing,
  useTheme,
} from '@/ui';

import { useDiagnostics } from '../hooks/useDiagnostics';
import { formatLogEntry } from '../diagnosticsReport';

const t = strings.diagnostics;
const PREVIOUS_SESSION_LINES = 15;

export function DiagnosticsScreen() {
  const { colors } = useTheme();
  const { info, entries, previousSessionLog, error, refresh, clear, share, dismissError } =
    useDiagnostics();
  // Newest first, so the latest events are visible without scrolling.
  const lines = [...entries].reverse();

  const rows: [string, string][] = [
    [t.appVersion, info.appVersion],
    [t.build, info.buildType],
    [t.os, info.os],
    [t.selectedModel, info.selectedModel ?? t.none],
    [t.runtime, info.runtime],
  ];
  const card = { backgroundColor: colors.surface, borderColor: colors.border };

  return (
    <Screen flush>
      <ScreenHeader title={strings.nav.diagnostics} />
      <View style={styles.header}>
        <FadeInView>
          <View style={[styles.card, card]}>
            {rows.map(([label, value]) => (
              <View key={label} style={styles.infoRow}>
                <Text style={[styles.label, { color: colors.textMuted }]}>{label}</Text>
                <Text style={[styles.value, { color: colors.text }]} selectable>
                  {value}
                </Text>
              </View>
            ))}
          </View>
        </FadeInView>
        {error && (
          <>
            <ErrorBanner
              message={error.userMessage}
              code={error.code}
              codeLabel={strings.errors.codeLabel}
            />
            <Button label={strings.errors.dismiss} variant="secondary" onPress={dismissError} />
          </>
        )}
        <View style={styles.actions}>
          <Button label={t.share} onPress={() => void share()} />
          <Button label={t.refresh} variant="secondary" onPress={refresh} />
          <Button label={t.clear} variant="danger" onPress={clear} />
        </View>
        {previousSessionLog.trim() !== '' && (
          <View style={[styles.card, card, { borderColor: colors.secondary }]}>
            <Text style={[styles.label, { color: colors.secondary }]}>{t.previousSession}</Text>
            <Text style={[styles.log, { color: colors.textMuted }]} selectable>
              {previousSessionLog.trimEnd().split('\n').slice(-PREVIOUS_SESSION_LINES).join('\n')}
            </Text>
          </View>
        )}
        <Text style={[styles.label, { color: colors.textMuted }]}>
          {t.logCount(entries.length)}
        </Text>
      </View>

      <FlatList
        data={lines}
        keyExtractor={(entry, index) => `${entry.timestamp}-${index}`}
        contentContainerStyle={styles.logs}
        renderItem={({ item }) => (
          <Text
            style={[
              styles.log,
              styles.entry,
              {
                color: item.level === 'error' ? colors.danger : colors.text,
                borderLeftColor:
                  item.level === 'error'
                    ? colors.danger
                    : item.level === 'warn'
                      ? colors.secondary
                      : colors.border,
              },
            ]}
            selectable
          >
            {formatLogEntry(item)}
          </Text>
        )}
        ListEmptyComponent={<Text style={{ color: colors.textMuted }}>{t.noLogs}</Text>}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: spacing.lg, paddingBottom: spacing.md, gap: spacing.sm },
  card: { borderWidth: 1, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.xs },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
  label: { fontSize: fontSize.small, fontWeight: '600' },
  value: { fontSize: fontSize.small, fontFamily: monoFont, flexShrink: 1, textAlign: 'right' },
  actions: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  logs: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg, gap: spacing.xs },
  log: { fontSize: 12, fontFamily: monoFont },
  entry: { borderLeftWidth: 2, paddingLeft: spacing.sm },
});
