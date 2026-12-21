import { AppError } from '@/core/errors';

import { strings } from '@/i18n';

export function autoLoadInterruptedError(): AppError {
  return new AppError({
    code: 'MODELS_AUTOLOAD_INTERRUPTED',
    message: 'The app closed during the previous automatic model load; skipping it this time',
    userMessage: strings.errors.autoLoadInterrupted,
  });
}

/** For failures that did not come from core/, which already maps its errors to AppError. */
export function unexpectedError(cause: unknown): AppError {
  return new AppError({
    code: 'MODELS_UNEXPECTED',
    message: 'Unexpected error in the models feature',
    userMessage: strings.errors.unexpected,
    cause,
  });
}
