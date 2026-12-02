import { AppError } from '@/core/errors';

import { createSavedState } from './savedState';
import type { StateFile } from './storage.types';

function createFakeFile(initial = '') {
  let content = initial;
  const file: StateFile = {
    read: async () => content,
    write: async (text) => {
      content = text;
    },
  };
  return { file, content: () => content };
}

const parseNumber = (raw: unknown) => (typeof raw === 'number' ? raw : null);

beforeEach(() => {
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

describe('createSavedState', () => {
  it('loads what was saved', async () => {
    const { file } = createFakeFile();
    const state = createSavedState(file, 'n', parseNumber);

    await state.save(7);

    expect(await state.load()).toBe(7);
  });

  it('loads null when nothing was saved', async () => {
    const state = createSavedState(createFakeFile().file, 'n', parseNumber);

    expect(await state.load()).toBeNull();
  });

  it('loads null for broken JSON', async () => {
    const state = createSavedState(createFakeFile('{oops').file, 'n', parseNumber);

    expect(await state.load()).toBeNull();
  });

  it('loads null when the content is not recognised', async () => {
    const state = createSavedState(createFakeFile('"text"').file, 'n', parseNumber);

    expect(await state.load()).toBeNull();
  });

  it('forgets the value after clear', async () => {
    const state = createSavedState(createFakeFile().file, 'n', parseNumber);
    await state.save(1);

    await state.clear();

    expect(await state.load()).toBeNull();
  });

  it('keeps the last value when saves overlap', async () => {
    const { file, content } = createFakeFile();
    const state = createSavedState(file, 'n', parseNumber);

    await Promise.all([state.save(1), state.save(2), state.save(3)]);

    expect(content()).toBe('3');
  });

  it('rejects with STORAGE_STATE_SAVE_FAILED and keeps saving afterwards', async () => {
    const { file, content } = createFakeFile();
    jest.spyOn(file, 'write').mockRejectedValueOnce(new Error('disk'));
    const state = createSavedState(file, 'n', parseNumber);

    const failed = await state.save(1).catch((error: unknown) => error);
    await state.save(2);

    expect(failed).toBeInstanceOf(AppError);
    expect((failed as AppError).code).toBe('STORAGE_STATE_SAVE_FAILED');
    expect(content()).toBe('2');
  });
});
