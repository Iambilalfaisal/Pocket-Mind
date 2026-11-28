import { AppError } from '@/core/errors';

import { strings } from '@/i18n';

/** For failures that did not come from core/, which already maps its errors to AppError. */
export function unexpectedError(cause: unknown): AppError {
  return new AppError({
    code: 'MODELS_UNEXPECTED',
    message: 'Unexpected error in the models feature',
    userMessage: strings.errors.unexpected,
    cause,
  });
}
