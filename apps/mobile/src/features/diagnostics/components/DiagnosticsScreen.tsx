import { FlatList, StyleSheet, Text, View } from 'react-native';

import { strings } from '@/i18n';
import { Button, ErrorBanner, Screen, ScreenHeader, fontSize, spacing, useTheme } from '@/ui';

import { useDiagnostics } from '../hooks/useDiagnostics';
import { formatLogEntry } from '../diagnosticsReport';

const t = strings.diagnostics;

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

  return (
    <Screen flush>
      <ScreenHeader title={strings.nav.diagnostics} />
      <View style={styles.header}>
        {rows.map(([label, value]) => (
          <Text key={label} style={[styles.row, { color: colors.text }]} selectable>
            <Text style={{ color: colors.textMuted }}>{label}: </Text>
            {value}
          </Text>
        ))}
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
          <>
            <Text style={[styles.row, { color: colors.text }]}>{t.previousSession}</Text>
            <Text style={[styles.log, { color: colors.textMuted }]} selectable>
              {previousSessionLog.trimEnd().split('\n').slice(-15).join('\n')}
            </Text>
          </>
        )}
        <Text style={[styles.row, { color: colors.textMuted }]}>{t.logCount(entries.length)}</Text>
      </View>

      <FlatList
        data={lines}
        keyExtractor={(entry, index) => `${entry.timestamp}-${index}`}
        contentContainerStyle={styles.logs}
        renderItem={({ item }) => (
          <Text
            style={[styles.log, { color: item.level === 'error' ? colors.danger : colors.text }]}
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
  header: { padding: spacing.lg, gap: spacing.sm },
  row: { fontSize: fontSize.small },
  actions: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  logs: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg, gap: spacing.xs },
  log: { fontSize: 12, fontFamily: 'Menlo' },
});
