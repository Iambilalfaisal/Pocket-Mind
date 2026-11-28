import { AppError } from '@/core/errors';
import type { ModelCatalogEntry } from '@/core/models';

import { createModelsStore } from './models.store';
import type { ModelsDependencies } from './models.store';

const model = (id: string): ModelCatalogEntry => ({
  id,
  displayName: id,
  url: `https://huggingface.co/x/resolve/abc/${id}.gguf`,
  revision: 'abc',
  fileName: `${id}.gguf`,
  sizeBytes: 1000,
  quantization: 'Q4_K_M',
  license: 'apache-2.0',
  contextDefault: 2048,
  promptFormatNotes: '',
});
const a = model('a');
const b = model('b');

function setup(
  overrides: Partial<ModelsDependencies['storage']> = {},
  engineOverrides: Partial<ModelsDependencies['engine']> = {},
) {
  const onDisk = new Set<string>();
  const calls = { unload: 0, loaded: [] as string[], stale: 0 };
  const deps: ModelsDependencies = {
    catalog: [a, b],
    storage: {
      isDownloaded: async (m) => onDisk.has(m.id),
      download: async (m, onProgress) => {
        onProgress({ bytesWritten: 500, totalBytes: 1000 });
        onDisk.add(m.id);
        return { status: 'completed', uri: `file:///${m.fileName}` };
      },
      cancelDownload: async () => {},
      delete: async (m) => void onDisk.delete(m.id),
      removeStaleDownloads: async () => void (calls.stale += 1),
      getModelUri: (m) => `file:///models/${m.fileName}`,
      ...overrides,
    },
    engine: {
      loadModel: async (options) => {
        calls.loaded.push(options.modelId);
        return 1234;
      },
      unload: async () => void (calls.unload += 1),
      ...engineOverrides,
    },
  };
  return { store: createModelsStore(deps), onDisk, calls };
}

const appError = (code: string) => new AppError({ code, message: 'm', userMessage: 'u' });

beforeEach(() => {
  jest.spyOn(console, 'info').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

describe('models store', () => {
  describe('initialize', () => {
    it('removes stale downloads once and reads which models are on disk', async () => {
      const { store, onDisk, calls } = setup();
      onDisk.add('b');

      await store.getState().initialize();
      await store.getState().initialize();

      expect(calls.stale).toBe(1);
      expect(store.getState().downloaded).toEqual({ a: false, b: true });
    });
  });

  describe('download', () => {
    it('marks the model as downloaded and resets progress', async () => {
      const { store } = setup();

      await store.getState().download(a);

      expect(store.getState()).toMatchObject({
        downloaded: { a: true },
        downloadingId: null,
        downloadProgress: 0,
        error: null,
      });
    });

    it('keeps the model as not downloaded when cancelled', async () => {
      const { store } = setup({ download: async () => ({ status: 'cancelled' }) });

      await store.getState().download(a);

      expect(store.getState().downloaded.a).toBeUndefined();
      expect(store.getState().error).toBeNull();
    });

    it('shows the AppError of a failed download and allows another try', async () => {
      const { store } = setup({
        download: async () => {
          throw appError('STORAGE_DISK_FULL');
        },
      });

      await store.getState().download(a);

      expect(store.getState().error).toMatchObject({ code: 'STORAGE_DISK_FULL' });
      expect(store.getState().downloadingId).toBeNull();
    });

    it('wraps an unexpected error as MODELS_UNEXPECTED', async () => {
      const { store } = setup({
        download: async () => {
          throw new Error('boom');
        },
      });

      await store.getState().download(a);

      expect(store.getState().error).toMatchObject({ code: 'MODELS_UNEXPECTED' });
    });

    it('ignores a second download while one is running', async () => {
      let release: () => void = () => {};
      const download = jest.fn(
        () =>
          new Promise<{ status: 'cancelled' }>((resolve) => {
            release = () => resolve({ status: 'cancelled' });
          }),
      );
      const { store } = setup({ download });
      const first = store.getState().download(a);

      await store.getState().download(b);
      release();
      await first;

      expect(download).toHaveBeenCalledTimes(1);
    });
  });

  describe('select', () => {
    it('loads a downloaded model and records the load time', async () => {
      const { store, calls } = setup();
      await store.getState().download(a);

      await store.getState().select(a);

      expect(calls.loaded).toEqual(['a']);
      expect(store.getState()).toMatchObject({ loadedId: 'a', loadMs: 1234, loadingId: null });
    });

    it('does not load a model that is not downloaded', async () => {
      const { store, calls } = setup();

      await store.getState().select(a);

      expect(calls.loaded).toEqual([]);
    });

    it('leaves nothing loaded and shows the error when loading fails', async () => {
      const { store } = setup(
        {},
        {
          loadModel: async () => {
            throw appError('LLM_LOAD_FAILED');
          },
        },
      );
      await store.getState().download(a);

      await store.getState().select(a);

      expect(store.getState()).toMatchObject({ loadedId: null, loadingId: null });
      expect(store.getState().error).toMatchObject({ code: 'LLM_LOAD_FAILED' });
    });
  });

  describe('remove', () => {
    it('unloads the model first when it is the loaded one', async () => {
      const { store, calls, onDisk } = setup();
      await store.getState().download(a);
      await store.getState().select(a);

      await store.getState().remove(a);

      expect(calls.unload).toBe(1);
      expect(onDisk.has('a')).toBe(false);
      expect(store.getState()).toMatchObject({ loadedId: null, downloaded: { a: false } });
    });

    it('does not touch the engine when removing a model that is not loaded', async () => {
      const { store, calls } = setup();
      await store.getState().download(a);

      await store.getState().remove(a);

      expect(calls.unload).toBe(0);
    });
  });
});
