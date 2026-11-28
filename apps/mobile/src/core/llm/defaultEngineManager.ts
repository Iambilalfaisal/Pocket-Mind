import { createEngineManager } from './engineManager';
import { createLlamaRnEngine } from './llamaRnEngine';

/** The app-wide instance, backed by llama.rn. */
export const engineManager = createEngineManager(createLlamaRnEngine());
