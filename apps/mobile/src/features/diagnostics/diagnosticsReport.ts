import type { LogEntry } from '@/core/logging';

import type { DeviceInfo } from './diagnostics.types';

/** One log entry as a single line, e.g. `12:00:01.250 ERROR [core/llm] load failed (LLM_LOAD_FAILED)`. */
export function formatLogEntry(entry: LogEntry): string {
  const time = new Date(entry.timestamp).toISOString().slice(11, 23);
  const code = entry.code ? ` (${entry.code})` : '';
  const fields = entry.fields
    ? ` ${Object.entries(entry.fields)
        .map(([key, value]) => `${key}=${value}`)
        .join(' ')}`
    : '';
  return `${time} ${entry.level.toUpperCase()} [${entry.scope}] ${entry.message}${code}${fields}`;
}

/**
 * The text a tester shares: device details, this session's logs oldest to newest, and, if the
 * app ended abnormally last time, the lines it managed to write before that.
 */
export function formatReport(
  info: DeviceInfo,
  entries: readonly LogEntry[],
  previousSession = '',
): string {
  const lines = [
    'PocketMind diagnostics',
    `App version: ${info.appVersion}`,
    `Build: ${info.buildType}`,
    `OS: ${info.os}`,
    `Selected model: ${info.selectedModel ?? 'none'}`,
    `Runtime: ${info.runtime}`,
    '',
    `Logs (${entries.length}):`,
    ...entries.map(formatLogEntry),
  ];
  if (previousSession.trim() !== '') {
    lines.push('', 'Previous session log:', previousSession.trimEnd());
  }
  return lines.join('\n');
}
