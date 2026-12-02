import type { ModelCatalogEntry } from '@/core/models';

/** The part of a catalog entry that storage needs. */
export type StoredModel = Pick<ModelCatalogEntry, 'id' | 'url' | 'fileName' | 'sizeBytes'>;

export type DownloadProgress = {
  bytesWritten: number;
  totalBytes: number;
};

export type DownloadResult = { status: 'completed'; uri: string } | { status: 'cancelled' };

/** What the app depends on; screens never touch files or the network directly. */
export type ModelStorage = {
  getModelUri: (model: StoredModel) => string;
  /** True only when the file exists AND its size matches the catalog. */
  isDownloaded: (model: StoredModel) => Promise<boolean>;
  /** One download at a time; rejects with an AppError (STORAGE_*) on failure. */
  download: (
    model: StoredModel,
    onProgress: (progress: DownloadProgress) => void,
  ) => Promise<DownloadResult>;
  cancelDownload: () => Promise<void>;
  /** Stops the running download but keeps its progress, e.g. when the app is backgrounded. */
  pauseDownload: () => Promise<void>;
  /** Continues a paused download; does nothing when none is paused. */
  resumeDownload: () => void;
  delete: (model: StoredModel) => Promise<void>;
  /** Removes `.part` files left by a download that was interrupted. Call once at startup. */
  removeStaleDownloads: () => Promise<void>;
};

export type FileDownloadOutcome =
  { kind: 'completed'; httpStatus: number } | { kind: 'cancelled' } | { kind: 'paused' };

export type FileDownload = {
  finished: Promise<FileDownloadOutcome>;
  cancel: () => Promise<void>;
  /** Ends this attempt (`finished` becomes `paused`); returns what is needed to continue it, or null. */
  pause: () => Promise<string | null>;
};

/** The seam over the file system and network; modelFiles.ts is the real implementation. */
export type ModelFiles = {
  /** Directory that holds models, ending with `/`. */
  modelsDirectory: string;
  ensureModelsDirectory: () => Promise<void>;
  /** Size in bytes, or null when the file does not exist. */
  sizeOf: (uri: string) => Promise<number | null>;
  freeDiskBytes: () => Promise<number>;
  listModelsDirectory: () => Promise<string[]>;
  /** Does nothing when the file is already gone. */
  remove: (uri: string) => Promise<void>;
  move: (fromUri: string, toUri: string) => Promise<void>;
  /** First `byteCount` bytes as a latin1 string. */
  readHeader: (uri: string, byteCount: number) => Promise<string>;
  /** With `resumeData` from `FileDownload.pause`, continues where that attempt stopped. */
  startDownload: (
    url: string,
    toUri: string,
    onBytesWritten: (bytesWritten: number) => void,
    resumeData?: string,
  ) => FileDownload;
};

/** A plain text file that survives the app being killed, used for logs. */
export type LogFile = {
  append: (text: string) => Promise<void>;
  /** Empty string when the file does not exist yet. */
  read: () => Promise<string>;
  clear: () => Promise<void>;
};

/** A small text file used to keep app state between launches. */
export type StateFile = {
  /** Empty string when the file does not exist yet. */
  read: () => Promise<string>;
  /** Replaces the whole file. */
  write: (text: string) => Promise<void>;
};

/** One value that survives the app being closed. Save rejects with STORAGE_STATE_SAVE_FAILED. */
export type SavedState<T> = {
  /** Null when nothing was saved or the saved data is not usable. */
  load: () => Promise<T | null>;
  save: (value: T) => Promise<void>;
  clear: () => Promise<void>;
};
