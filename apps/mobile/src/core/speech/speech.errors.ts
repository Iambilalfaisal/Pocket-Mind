import { AppError } from '@/core/errors';

export function ttsFailedError(cause: unknown): AppError {
  return new AppError({
    code: 'SPEECH_TTS_FAILED',
    message: 'Text-to-speech failed',
    userMessage:
      'Could not read the reply aloud. Check that your phone has an English voice installed.',
    cause,
  });
}
