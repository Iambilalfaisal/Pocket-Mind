import type { AppError } from '@/core/errors';
import type { ModelCatalogEntry } from '@/core/models';

export type ModelStatus = 'notDownloaded' | 'downloading' | 'downloaded' | 'loading' | 'ready';

export type ModelsState = {
  initialized: boolean;
  /** Catalog id -> file is complete on disk. */
  downloaded: Record<string, boolean>;
  downloadingId: string | null;
  /** 0 to 1, for the model being downloaded. */
  downloadProgress: number;
  loadingId: string | null;
  /** The model currently loaded in the engine. */
  loadedId: string | null;
  loadMs: number | null;
  /** The latest failure to show; cleared by dismissError or the next action. */
  error: AppError | null;
  /** Safe to call more than once: runs once at app start. */
  initialize: () => Promise<void>;
  download: (model: ModelCatalogEntry) => Promise<void>;
  cancelDownload: () => Promise<void>;
  remove: (model: ModelCatalogEntry) => Promise<void>;
  /** Loads a downloaded model into the engine, replacing the current one. */
  select: (model: ModelCatalogEntry) => Promise<void>;
  dismissError: () => void;
};
