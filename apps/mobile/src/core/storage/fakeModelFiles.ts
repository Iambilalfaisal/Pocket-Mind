import type { FileDownloadOutcome, ModelFiles } from './storage.types';

type StoredFile = { size: number; header: string };

/** What the next fake download does. A download with `hang` only ends when cancelled. */
export type DownloadScript = {
  size: number;
  header?: string;
  httpStatus?: number;
  progress?: number[];
  failWith?: Error;
  hang?: boolean;
  /** What pausing this download hands back; null means the OS gave no resume data. */
  resumeData?: string | null;
};

/** In-memory ModelFiles for tests of downloadTask and modelStorage. */
export function createFakeModelFiles(freeBytes = Number.MAX_SAFE_INTEGER) {
  const files = new Map<string, StoredFile>();
  let script: DownloadScript = { size: 0 };
  const queuedScripts: DownloadScript[] = [];
  const startedWithResumeData: (string | undefined)[] = [];
  const modelsDirectory = 'file:///models/';

  const modelFiles: ModelFiles = {
    modelsDirectory,
    ensureModelsDirectory: async () => {},
    sizeOf: async (uri) => files.get(uri)?.size ?? null,
    freeDiskBytes: async () => freeBytes,
    listModelsDirectory: async () =>
      [...files.keys()].map((uri) => uri.slice(modelsDirectory.length)),
    remove: async (uri) => {
      files.delete(uri);
    },
    move: async (fromUri, toUri) => {
      const file = files.get(fromUri);
      if (!file) throw new Error(`no such file ${fromUri}`);
      files.delete(fromUri);
      files.set(toUri, file);
    },
    readHeader: async (uri, byteCount) => (files.get(uri)?.header ?? '').slice(0, byteCount),
    startDownload: (_url, toUri, onBytesWritten, resumeData) => {
      startedWithResumeData.push(resumeData);
      const current = queuedScripts.shift() ?? script;
      script = current;
      let cancel = () => {};
      let end = (_outcome: FileDownloadOutcome) => {};
      const ended = new Promise<FileDownloadOutcome>((resolve) => {
        end = resolve;
        cancel = () => resolve({ kind: 'cancelled' });
      });
      const finished = current.hang
        ? ended
        : (async (): Promise<FileDownloadOutcome> => {
            current.progress?.forEach(onBytesWritten);
            if (current.failWith) throw current.failWith;
            files.set(toUri, { size: current.size, header: current.header ?? 'GGUF' });
            return { kind: 'completed', httpStatus: current.httpStatus ?? 200 };
          })();
      return {
        finished,
        cancel: async () => {
          if (current.hang) files.set(toUri, { size: 1, header: '' });
          cancel();
        },
        pause: async () => {
          end({ kind: 'paused' });
          return current.resumeData === undefined ? 'resume-data' : current.resumeData;
        },
      };
    },
  };

  return {
    modelFiles,
    files,
    modelsDirectory,
    /** Each call scripts one more download, in order; the last script repeats. */
    scriptNextDownload: (next: DownloadScript) => {
      queuedScripts.push(next);
    },
    /** The `resumeData` each startDownload call received, in order. */
    startedWithResumeData,
    putFile: (name: string, size: number, header = 'GGUF') =>
      files.set(`${modelsDirectory}${name}`, { size, header }),
  };
}
