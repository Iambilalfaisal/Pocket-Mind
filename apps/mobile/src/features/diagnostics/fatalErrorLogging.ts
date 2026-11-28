import { createLogger } from '@/core/logging';

const log = createLogger('app');
const MAX_MESSAGE_LENGTH = 300;

/** Logs uncaught JavaScript errors, then lets React Native handle them as before. */
export function logFatalErrors(): void {
  const previousHandler = ErrorUtils.getGlobalHandler();
  ErrorUtils.setGlobalHandler((error, isFatal) => {
    const description = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    log.error(
      `uncaught ${isFatal ? 'fatal ' : ''}error: ${description.slice(0, MAX_MESSAGE_LENGTH)}`,
      error,
    );
    previousHandler(error, isFatal);
  });
}
