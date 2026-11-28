import { createLogger, logBuffer, setLogSink } from '@/core/logging';
import type { LogFile } from '@/core/storage';

import { startPersistentLogs } from './persistentLogs';

function createFakeLogFile(initial = '') {
  let content = initial;
  const file: LogFile = {
    read: async () => content,
    clear: async () => {
      content = '';
    },
    append: async (text) => {
      content += text;
    },
  };
  return { file, content: () => content };
}

const flush = () => new Promise<void>((resolve) => setImmediate(() => resolve()));

beforeEach(() => {
  logBuffer.clear();
  jest.spyOn(console, 'info').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  setLogSink(null);
  jest.restoreAllMocks();
});

describe('startPersistentLogs', () => {
  it('returns the previous session and starts a fresh file', async () => {
    const { file, content } = createFakeLogFile('old line\n');

    const previous = await startPersistentLogs(file);

    expect(previous).toBe('old line\n');
    expect(content()).toBe('');
  });

  it('writes every new log entry to the file, in order', async () => {
    const { file, content } = createFakeLogFile();
    await startPersistentLogs(file, (entry) => entry.message);
    const log = createLogger('core/test');

    log.info('first');
    log.info('second');
    await flush();

    expect(content()).toBe('first\nsecond\n');
  });

  it('keeps writing after one write fails', async () => {
    const { file, content } = createFakeLogFile();
    const append = jest.spyOn(file, 'append').mockRejectedValueOnce(new Error('disk'));
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    await startPersistentLogs(file, (entry) => entry.message);
    const log = createLogger('core/test');

    log.info('lost');
    log.info('kept');
    await flush();

    expect(append).toHaveBeenCalledTimes(2);
    expect(content()).toBe('kept\n');
  });
});
