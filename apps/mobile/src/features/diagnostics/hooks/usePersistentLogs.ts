import { useEffect } from 'react';

import { createLogger } from '@/core/logging';
import { logFile } from '@/core/storage';

import { useDiagnosticsStore } from '../diagnostics.store';
import { logFatalErrors } from '../fatalErrorLogging';
import { startPersistentLogs } from '../persistentLogs';

const log = createLogger('features/diagnostics');

/** Call once from the root layout: logs now survive a crash and show up after the next launch. */
export function usePersistentLogs(): void {
  useEffect(() => {
    logFatalErrors();
    startPersistentLogs(logFile)
      .then((previous) => {
        useDiagnosticsStore.getState().setPreviousSessionLog(previous);
        log.info('session started', { previousLogLength: previous.length });
      })
      .catch((error: unknown) => console.warn('Could not start the session log', error));
  }, []);
}
