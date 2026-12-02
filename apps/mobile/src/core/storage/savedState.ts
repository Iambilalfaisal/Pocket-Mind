import { createLogger } from '@/core/logging';

import { stateSaveFailedError } from './storage.errors';
import type { SavedState, StateFile } from './storage.types';

const log = createLogger('core/storage');

/**
 * One JSON value kept in a file between app launches. `parse` must return null for anything
 * it does not recognise, so a corrupt or outdated file starts fresh instead of crashing.
 * Writes run one after another, so the last save always wins.
 */
export function createSavedState<T>(
  file: StateFile,
  name: string,
  parse: (raw: unknown) => T | null,
): SavedState<T> {
  let queue: Promise<void> = Promise.resolve();

  const write = (text: string): Promise<void> => {
    const next = queue.then(() => file.write(text));
    queue = next.catch(() => {});
    return next.catch((error: unknown) => {
      const appError = stateSaveFailedError(name, error);
      log.error('saving state failed', appError);
      throw appError;
    });
  };

  return {
    load: async () => {
      try {
        const text = await file.read();
        if (text === '') return null;
        const value = parse(JSON.parse(text));
        if (value === null) log.warn('saved state not recognised, ignoring it', { name });
        return value;
      } catch {
        log.warn('saved state unreadable, ignoring it', { name });
        return null;
      }
    },
    save: (value) => write(JSON.stringify(value)),
    clear: () => write(''),
  };
}
