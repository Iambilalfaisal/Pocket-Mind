import { engineManager } from '@/core/llm';
import { modelCatalog } from '@/core/models';
import { autoLoadGuardState, modelStorage, selectedModelState } from '@/core/storage';

import { createModelsStore } from '../models.store';

/** The app-wide models store, wired to the real storage and engine. */
export const useModelsStore = createModelsStore({
  storage: modelStorage,
  engine: engineManager,
  catalog: modelCatalog,
  selectedModel: selectedModelState,
  autoLoadGuard: autoLoadGuardState,
});
