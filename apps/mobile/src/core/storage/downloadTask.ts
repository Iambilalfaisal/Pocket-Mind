import { AppError } from '@/core/errors';
import { createLogger } from '@/core/logging';

import { assertEnoughDiskSpace } from './diskSpace';
import { downloadFailedError, invalidFileError, sizeMismatchError } from './storage.errors';
import type {
  DownloadProgress,
  DownloadResult,
  FileDownload,
  FileDownloadOutcome,
  ModelFiles,
  StoredModel,
} from './storage.types';

const log = createLogger('core/storage');

const GGUF_MAGIC = 'GGUF';
const HTTP_OK = 200;
const LOG_EVERY_PERCENT = 25;

export const partFileName = (model: StoredModel) => `${model.fileName}.part`;

export type DownloadTask = {
  done: Promise<DownloadResult>;
  cancel: () => Promise<void>;
  /** Stops the transfer but keeps its progress; `resume` continues it. */
  pause: () => Promise<void>;
  resume: () => void;
};

/**
 * Downloads to `<file>.part`, checks status, size and GGUF header, then renames it.
 * A partial or invalid file never ends up at the final path. `pause` and `resume` let a
 * download outlive the app being backgrounded; without resume data from the OS it restarts.
 */
export function startModelDownload(
  files: ModelFiles,
  model: StoredModel,
  onProgress: (progress: DownloadProgress) => void,
): DownloadTask {
  const partUri = `${files.modelsDirectory}${partFileName(model)}`;
  const finalUri = `${files.modelsDirectory}${model.fileName}`;
  let cancelRequested = false;
  let active: FileDownload | undefined;
  let paused = false;
  let resumeDataOfPause: Promise<string | null> = Promise.resolve(null);
  let wakeFromPause: (() => void) | undefined;

  /** Runs the transfer, pausing and continuing it, until it completes or is cancelled. */
  async function transfer(
    onBytesWritten: (bytesWritten: number) => void,
  ): Promise<Exclude<FileDownloadOutcome, { kind: 'paused' }>> {
    let resumeData: string | undefined;
    for (;;) {
      active = files.startDownload(model.url, partUri, onBytesWritten, resumeData);
      log.info('download requested from the OS', {
        modelId: model.id,
        resumed: resumeData !== undefined,
      });
      if (cancelRequested) await active.cancel();

      const outcome = await active.finished;
      if (outcome.kind !== 'paused') return outcome;

      resumeData = (await resumeDataOfPause) ?? undefined;
      log.info('download paused', { modelId: model.id, canResume: resumeData !== undefined });
      if (resumeData === undefined) await files.remove(partUri);
      if (paused) await new Promise<void>((resolve) => (wakeFromPause = resolve));
      if (cancelRequested) return { kind: 'cancelled' };
    }
  }

  async function run(): Promise<DownloadResult> {
    const startedAt = Date.now();
    log.info('download preparing', { modelId: model.id });
    await files.ensureModelsDirectory();
    const freeBytes = await files.freeDiskBytes();
    log.info('download disk checked', { modelId: model.id, freeBytes });
    assertEnoughDiskSpace(freeBytes, model);
    await files.remove(partUri);
    if (cancelRequested) return { status: 'cancelled' };

    log.info('download start', { modelId: model.id, sizeBytes: model.sizeBytes });
    // Lets the line above be handed to the log file before the native call, which can crash.
    await Promise.resolve();
    let nextLogPercent = LOG_EVERY_PERCENT;
    const onBytesWritten = (bytesWritten: number) => {
      onProgress({ bytesWritten, totalBytes: model.sizeBytes });
      const percent = Math.floor((bytesWritten / model.sizeBytes) * 100);
      while (percent >= nextLogPercent && nextLogPercent < 100) {
        log.info('download progress', { modelId: model.id, percent: nextLogPercent });
        nextLogPercent += LOG_EVERY_PERCENT;
      }
    };

    const outcome = await transfer(onBytesWritten);
    if (outcome.kind === 'cancelled') {
      await files.remove(partUri);
      log.info('download cancelled', { modelId: model.id });
      return { status: 'cancelled' };
    }
    if (outcome.httpStatus !== HTTP_OK) {
      throw downloadFailedError(`server answered HTTP ${outcome.httpStatus}`);
    }

    const actualBytes = await files.sizeOf(partUri);
    if (actualBytes !== model.sizeBytes) {
      throw sizeMismatchError(model.sizeBytes, actualBytes ?? 0);
    }
    if ((await files.readHeader(partUri, GGUF_MAGIC.length)) !== GGUF_MAGIC) {
      throw invalidFileError();
    }

    await files.move(partUri, finalUri);
    log.info('download end', { modelId: model.id, durationMs: Date.now() - startedAt });
    return { status: 'completed', uri: finalUri };
  }

  const done = run().catch(async (error: unknown) => {
    await files.remove(partUri);
    const appError =
      error instanceof AppError ? error : downloadFailedError('unexpected error', error);
    log.error('download failed', appError);
    throw appError;
  });

  return {
    done,
    cancel: async () => {
      cancelRequested = true;
      wakeFromPause?.();
      await active?.cancel();
    },
    pause: async () => {
      if (paused || !active) return;
      paused = true;
      resumeDataOfPause = active.pause().catch((error: unknown) => {
        log.warn('download pause failed', { modelId: model.id });
        console.warn(error);
        return null;
      });
      await resumeDataOfPause;
    },
    resume: () => {
      paused = false;
      wakeFromPause?.();
    },
  };
}
