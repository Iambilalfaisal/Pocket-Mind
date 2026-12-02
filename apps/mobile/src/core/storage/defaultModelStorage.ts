import { createLogFile, createModelFiles, createStateFile } from './modelFiles';
import { createModelStorage } from './modelStorage';
import { createSavedState } from './savedState';

/** The app-wide instance, backed by the real file system. */
export const modelStorage = createModelStorage(createModelFiles());

/** The app-wide session log file, so logs survive a crash. */
export const logFile = createLogFile();

/** The model the user last chose, so it loads again at the next launch. */
export const selectedModelState = createSavedState(
  createStateFile('selected-model.json'),
  'selected-model',
  (raw) => (typeof raw === 'string' ? raw : null),
);
