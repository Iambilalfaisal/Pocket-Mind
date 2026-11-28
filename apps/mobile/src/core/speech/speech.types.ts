export type TextToSpeech = {
  /** Resolves when the text has been spoken or speech was stopped; rejects with SPEECH_TTS_FAILED. */
  speak: (text: string) => Promise<void>;
  /** Interrupts the current speech. */
  stop: () => Promise<void>;
};
