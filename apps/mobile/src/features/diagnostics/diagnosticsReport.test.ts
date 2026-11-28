import type { LogEntry } from '@/core/logging';

import type { DeviceInfo } from './diagnostics.types';
import { formatLogEntry, formatReport } from './diagnosticsReport';

const info: DeviceInfo = {
  appVersion: '0.1.0',
  buildType: 'release',
  os: 'ios 26.0',
  selectedModel: 'qwen3.5-2b',
  runtime: 'llama.rn 0.12.9 (llama.cpp build 1, abc)',
};

const entry = (overrides: Partial<LogEntry>): LogEntry => ({
  timestamp: Date.UTC(2026, 10, 28, 12, 0, 1, 250),
  level: 'info',
  scope: 'core/llm',
  message: 'model load end',
  ...overrides,
});

describe('formatLogEntry', () => {
  it('shows time, level, scope and message', () => {
    expect(formatLogEntry(entry({}))).toBe('12:00:01.250 INFO [core/llm] model load end');
  });

  it('appends the error code and the fields', () => {
    expect(
      formatLogEntry(
        entry({ level: 'error', code: 'LLM_LOAD_FAILED', fields: { modelId: 'q', loadMs: 12 } }),
      ),
    ).toBe('12:00:01.250 ERROR [core/llm] model load end (LLM_LOAD_FAILED) modelId=q loadMs=12');
  });
});

describe('formatReport', () => {
  it('starts with the device details and ends with the logs in order', () => {
    const report = formatReport(info, [entry({ message: 'first' }), entry({ message: 'second' })]);
    const lines = report.split('\n');

    expect(lines.slice(0, 6)).toEqual([
      'PocketMind diagnostics',
      'App version: 0.1.0',
      'Build: release',
      'OS: ios 26.0',
      'Selected model: qwen3.5-2b',
      'Runtime: llama.rn 0.12.9 (llama.cpp build 1, abc)',
    ]);
    expect(lines.at(-2)).toContain('first');
    expect(lines.at(-1)).toContain('second');
    expect(report).toContain('Logs (2):');
  });

  it('adds the previous session log at the end when there is one', () => {
    const report = formatReport(info, [], 'old line 1\nold line 2\n');

    expect(report.endsWith('Previous session log:\nold line 1\nold line 2')).toBe(true);
  });

  it('leaves out the previous session section when it is empty', () => {
    expect(formatReport(info, [], '  \n')).not.toContain('Previous session');
  });

  it('says none when no model is selected', () => {
    expect(formatReport({ ...info, selectedModel: null }, [])).toContain('Selected model: none');
  });
});
