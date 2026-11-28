import * as Speech from 'expo-speech';

import { expoSpeechTts } from './expoSpeechTts';

jest.mock('expo-speech', () => ({ speak: jest.fn(), stop: jest.fn() }));

const speakMock = jest.mocked(Speech.speak);

describe('expoSpeechTts', () => {
  beforeEach(() => {
    jest.spyOn(console, 'info').mockImplementation(() => {});
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => jest.restoreAllMocks());

  it('speaks English and resolves when the OS reports it is done', async () => {
    speakMock.mockImplementation((_text, options) => void options?.onDone?.());

    await expect(expoSpeechTts.speak('Hello there')).resolves.toBeUndefined();

    expect(speakMock).toHaveBeenCalledWith(
      'Hello there',
      expect.objectContaining({ language: 'en-US' }),
    );
  });

  it('resolves when speech is stopped', async () => {
    speakMock.mockImplementation((_text, options) => void options?.onStopped?.());

    await expect(expoSpeechTts.speak('Hello')).resolves.toBeUndefined();
  });

  it('rejects with SPEECH_TTS_FAILED when the OS reports an error', async () => {
    speakMock.mockImplementation(
      (_text, options) => void options?.onError?.(new Error('no voice')),
    );

    await expect(expoSpeechTts.speak('Hello')).rejects.toMatchObject({
      code: 'SPEECH_TTS_FAILED',
    });
  });

  it('does not call the OS for empty text', async () => {
    speakMock.mockClear();

    await expoSpeechTts.speak('   ');

    expect(speakMock).not.toHaveBeenCalled();
  });

  it('stops the OS speech', async () => {
    await expoSpeechTts.stop();

    expect(Speech.stop).toHaveBeenCalled();
  });
});
