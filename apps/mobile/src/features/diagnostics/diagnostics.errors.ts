import { AppError } from '@/core/errors';

import { strings } from '@/i18n';

export function shareFailedError(cause: unknown): AppError {
  return new AppError({
    code: 'DIAGNOSTICS_SHARE_FAILED',
    message: 'The share sheet failed',
    userMessage: strings.diagnostics.shareFailed,
    cause,
  });
}
