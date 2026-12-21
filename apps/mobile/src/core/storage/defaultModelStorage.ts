import { createLogFile, createModelFiles, createStateFile } from './modelFiles';
import { createModelStorage } from './modelStorage';
import { createSavedState } from './savedState';

/** The app-wide instance, backed by the real file system. */
export const modelStorage = createModelStorage(createModelFiles());

/** The app-wide session log file, so logs survive a crash. */
export const logFile = createLogFile();

/** Set while the remembered model loads at launch, so a load that kills the app is not retried forever. */
export const autoLoadGuardState = createSavedState(
  createStateFile('autoload-guard.json'),
  'autoload-guard',
  (raw) => (typeof raw === 'string' ? raw : null),
);

/** The model the user last chose, so it loads again at the next launch. */
export const selectedModelState = createSavedState(
  createStateFile('selected-model.json'),
  'selected-model',
  (raw) => (typeof raw === 'string' ? raw : null),
);
