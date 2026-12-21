import { AppError } from '@/core/errors';

import { strings } from '@/i18n';

export function lowMemoryError(): AppError {
  return new AppError({
    code: 'CHAT_LOW_MEMORY',
    message: 'The OS reported low memory while a reply was being generated',
    userMessage: strings.errors.lowMemory,
  });
}

/** For failures that did not come from core/, which already maps its errors to AppError. */
export function unexpectedError(cause: unknown): AppError {
  return new AppError({
    code: 'CHAT_UNEXPECTED',
    message: 'Unexpected error in the chat feature',
    userMessage: strings.errors.unexpected,
    cause,
  });
}
