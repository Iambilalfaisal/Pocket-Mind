import {
  createDownloadResumable,
  deleteAsync,
  documentDirectory,
  EncodingType,
  FileSystemSessionType,
  getFreeDiskStorageAsync,
  getInfoAsync,
  makeDirectoryAsync,
  moveAsync,
  readAsStringAsync,
  readDirectoryAsync,
  writeAsStringAsync,
} from 'expo-file-system/legacy';

import { unavailableError } from './storage.errors';
import type { LogFile, ModelFiles, StateFile } from './storage.types';

/**
 * The only file that imports expo-file-system. Kept thin on purpose: all decisions live in
 * downloadTask.ts and modelStorage.ts, which are tested against a fake ModelFiles.
 */
export function createModelFiles(): ModelFiles {
  if (!documentDirectory) throw unavailableError();
  const modelsDirectory = `${documentDirectory}models/`;

  return {
    modelsDirectory,

    ensureModelsDirectory: () => makeDirectoryAsync(modelsDirectory, { intermediates: true }),

    sizeOf: async (uri) => {
      const info = await getInfoAsync(uri);
      return info.exists ? info.size : null;
    },

    freeDiskBytes: getFreeDiskStorageAsync,

    listModelsDirectory: () => readDirectoryAsync(modelsDirectory),

    remove: (uri) => deleteAsync(uri, { idempotent: true }),

    move: (fromUri, toUri) => moveAsync({ from: fromUri, to: toUri }),

    readHeader: async (uri, byteCount) =>
      atob(
        await readAsStringAsync(uri, {
          encoding: EncodingType.Base64,
          position: 0,
          length: byteCount,
        }),
      ),

    startDownload: (url, toUri, onBytesWritten) => {
      // A foreground session: the default background session crashed the app on the first
      // device test. The cost is that a download ends if the app is backgrounded.
      const resumable = createDownloadResumable(
        url,
        toUri,
        { sessionType: FileSystemSessionType.FOREGROUND },
        ({ totalBytesWritten }) => onBytesWritten(totalBytesWritten),
      );
      return {
        finished: resumable
          .downloadAsync()
          .then((result) =>
            result ? { kind: 'completed', httpStatus: result.status } : { kind: 'cancelled' },
          ),
        cancel: () => resumable.cancelAsync(),
      };
    },
  };
}

/** Same wrapper rule as above: this file is also where the log file touches the file system. */
export function createLogFile(): LogFile {
  if (!documentDirectory) throw unavailableError();
  const uri = `${documentDirectory}session.log`;

  return {
    append: (text) => writeAsStringAsync(uri, text, { append: true }),
    read: async () => ((await getInfoAsync(uri)).exists ? readAsStringAsync(uri) : ''),
    clear: () => deleteAsync(uri, { idempotent: true }),
  };
}

/** Same wrapper rule: a named text file in the app's document directory. */
export function createStateFile(fileName: string): StateFile {
  if (!documentDirectory) throw unavailableError();
  const uri = `${documentDirectory}${fileName}`;

  return {
    read: async () => ((await getInfoAsync(uri)).exists ? readAsStringAsync(uri) : ''),
    write: (text) => writeAsStringAsync(uri, text),
  };
}
