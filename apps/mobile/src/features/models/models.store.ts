import { create } from 'zustand';

import { AppError } from '@/core/errors';
import type { EngineManager } from '@/core/llm';
import { createLogger } from '@/core/logging';
import type { ModelCatalogEntry } from '@/core/models';
import type { ModelStorage, SavedState } from '@/core/storage';

import { autoLoadInterruptedError, unexpectedError } from './models.errors';
import type { ModelsState } from './models.types';

const log = createLogger('features/models');

export type ModelsDependencies = {
  storage: Pick<
    ModelStorage,
    | 'isDownloaded'
    | 'download'
    | 'cancelDownload'
    | 'delete'
    | 'removeStaleDownloads'
    | 'getModelUri'
  >;
  engine: Pick<EngineManager, 'loadModel' | 'unload'>;
  catalog: readonly ModelCatalogEntry[];
  /** Id of the model the user last chose; it loads again at the next launch. */
  selectedModel: SavedState<string>;
  /** Holds the model id while it loads at launch; still set at the next launch means that load killed the app. */
  autoLoadGuard: SavedState<string>;
};

const asAppError = (error: unknown): AppError =>
  error instanceof AppError ? error : unexpectedError(error);

export function createModelsStore({
  storage,
  engine,
  catalog,
  selectedModel,
  autoLoadGuard,
}: ModelsDependencies) {
  return create<ModelsState>()((set, get) => {
    const isBusy = () => get().downloadingId !== null || get().loadingId !== null;

    const fail = (error: unknown) => {
      const appError = asAppError(error);
      log.error('models action failed', appError);
      set({ error: appError });
    };

    /** Remembering the choice is a convenience: a failure is already logged, so it is not shown. */
    const remember = (save: Promise<void>) => save.catch(() => {});

    return {
      initialized: false,
      downloaded: {},
      downloadingId: null,
      downloadProgress: 0,
      loadingId: null,
      loadedId: null,
      loadMs: null,
      error: null,

      initialize: async () => {
        if (get().initialized) return;
        set({ initialized: true });
        try {
          await storage.removeStaleDownloads();
          const flags = await Promise.all(catalog.map((model) => storage.isDownloaded(model)));
          set({ downloaded: Object.fromEntries(catalog.map((model, i) => [model.id, flags[i]])) });
          const savedId = await selectedModel.load();
          const saved = catalog.find((model) => model.id === savedId);
          if (saved && get().downloaded[saved.id]) {
            if ((await autoLoadGuard.load()) !== null) {
              log.warn('skipping the automatic load: the previous one never finished', {
                modelId: saved.id,
              });
              await remember(autoLoadGuard.clear());
              set({ error: autoLoadInterruptedError() });
            } else {
              await remember(autoLoadGuard.save(saved.id));
              await get().select(saved);
              await remember(autoLoadGuard.clear());
            }
          }
        } catch (error) {
          fail(error);
        }
      },

      download: async (model) => {
        if (isBusy()) return;
        set({ downloadingId: model.id, downloadProgress: 0, error: null });
        try {
          const result = await storage.download(model, ({ bytesWritten, totalBytes }) => {
            const progress = Math.floor((bytesWritten / totalBytes) * 100) / 100;
            if (progress !== get().downloadProgress) set({ downloadProgress: progress });
          });
          if (result.status === 'completed') {
            set((state) => ({ downloaded: { ...state.downloaded, [model.id]: true } }));
          }
        } catch (error) {
          fail(error);
        } finally {
          set({ downloadingId: null, downloadProgress: 0 });
        }
      },

      cancelDownload: async () => {
        try {
          await storage.cancelDownload();
        } catch (error) {
          fail(error);
        }
      },

      remove: async (model) => {
        if (isBusy()) return;
        set({ error: null });
        try {
          if (get().loadedId === model.id) {
            await engine.unload();
            set({ loadedId: null, loadMs: null });
            await remember(selectedModel.clear());
          }
          await storage.delete(model);
          set((state) => ({ downloaded: { ...state.downloaded, [model.id]: false } }));
        } catch (error) {
          fail(error);
        }
      },

      select: async (model) => {
        if (isBusy() || get().loadedId === model.id || !get().downloaded[model.id]) return;
        set({ loadingId: model.id, error: null });
        try {
          const loadMs = await engine.loadModel({
            modelId: model.id,
            modelUri: storage.getModelUri(model),
            contextSize: model.contextDefault,
          });
          set({ loadedId: model.id, loadMs });
          await remember(selectedModel.save(model.id));
        } catch (error) {
          set({ loadedId: null, loadMs: null });
          fail(error);
        } finally {
          set({ loadingId: null });
        }
      },

      dismissError: () => set({ error: null }),
    };
  });
}
