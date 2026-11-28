import * as Speech from 'expo-speech';

import { createLogger } from '@/core/logging';

import { ttsFailedError } from './speech.errors';
import type { TextToSpeech } from './speech.types';

const log = createLogger('core/speech');

/** The only file that imports expo-speech. Uses the OS voices, so it works offline. */
export const expoSpeechTts: TextToSpeech = {
  speak: (text) => {
    if (text.trim() === '') return Promise.resolve();
    return new Promise<void>((resolve, reject) => {
      log.info('speak start', { textLength: text.length });
      Speech.speak(text, {
        language: 'en-US',
        onDone: resolve,
        onStopped: resolve,
        onError: (error) => {
          const appError = ttsFailedError(error);
          log.error('speak failed', appError);
          reject(appError);
        },
      });
    });
  },
  stop: () => Speech.stop(),
};
