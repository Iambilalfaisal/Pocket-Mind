import { getModelStatus } from './modelStatus';

const idle = { downloaded: {}, downloadingId: null, loadingId: null, loadedId: null };

describe('getModelStatus', () => {
  it('is notDownloaded by default', () => {
    expect(getModelStatus('a', idle)).toBe('notDownloaded');
  });

  it('is downloaded when the file is complete', () => {
    expect(getModelStatus('a', { ...idle, downloaded: { a: true } })).toBe('downloaded');
  });

  it('reflects only the model that is downloading or loading', () => {
    expect(getModelStatus('a', { ...idle, downloadingId: 'a' })).toBe('downloading');
    expect(getModelStatus('b', { ...idle, downloadingId: 'a' })).toBe('notDownloaded');
    expect(getModelStatus('a', { ...idle, downloaded: { a: true }, loadingId: 'a' })).toBe(
      'loading',
    );
  });

  it('is ready for the loaded model', () => {
    expect(getModelStatus('a', { ...idle, downloaded: { a: true }, loadedId: 'a' })).toBe('ready');
  });
});
