import { AppError } from '@/core/errors';

export function loadFailedError(cause: unknown): AppError {
  return new AppError({
    code: 'LLM_LOAD_FAILED',
    message: 'The model could not be loaded',
    userMessage:
      'The model could not be loaded. Your phone may be low on memory: close other apps or try a smaller model.',
    cause,
  });
}

export function generationFailedError(cause: unknown): AppError {
  return new AppError({
    code: 'LLM_GENERATION_FAILED',
    message: 'Generation failed',
    userMessage: 'Something went wrong while writing the reply. Please try again.',
    cause,
  });
}

export function contextOverflowError(neededTokens: number, availableTokens: number): AppError {
  return new AppError({
    code: 'LLM_CONTEXT_OVERFLOW',
    message: `The system prompt and latest message need ${neededTokens} tokens, only ${availableTokens} fit`,
    userMessage: 'That message is too long for this model. Please shorten it.',
  });
}

export function busyError(): AppError {
  return new AppError({
    code: 'LLM_BUSY',
    message: 'The engine is already loading or generating',
    userMessage: 'Please wait for the current reply to finish.',
  });
}

export function notLoadedError(): AppError {
  return new AppError({
    code: 'LLM_NOT_LOADED',
    message: 'No model is loaded',
    userMessage: 'No model is loaded yet. Pick a downloaded model first.',
  });
}
