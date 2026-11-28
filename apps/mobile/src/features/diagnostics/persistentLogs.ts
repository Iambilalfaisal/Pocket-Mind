import { setLogSink } from '@/core/logging';
import type { LogEntry } from '@/core/logging';
import type { LogFile } from '@/core/storage';

import { formatLogEntry } from './diagnosticsReport';

/**
 * Starts writing every log entry to `file`, and returns what the previous session left there.
 * The in-memory buffer dies with the app; this file is how a crash can still be diagnosed.
 */
export async function startPersistentLogs(
  file: LogFile,
  formatEntry: (entry: LogEntry) => string = formatLogEntry,
): Promise<string> {
  const previousSession = await file.read();
  await file.clear();

  // Entries are written one after another so lines never interleave.
  let queue: Promise<void> = Promise.resolve();
  setLogSink((entry) => {
    queue = queue
      .then(() => file.append(`${formatEntry(entry)}\n`))
      .catch((error: unknown) => console.warn('Could not write the session log', error));
  });

  return previousSession;
}
