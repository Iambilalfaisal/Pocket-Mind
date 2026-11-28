import { createLogFile, createModelFiles } from './modelFiles';
import { createModelStorage } from './modelStorage';

/** The app-wide instance, backed by the real file system. */
export const modelStorage = createModelStorage(createModelFiles());

/** The app-wide session log file, so logs survive a crash. */
export const logFile = createLogFile();
