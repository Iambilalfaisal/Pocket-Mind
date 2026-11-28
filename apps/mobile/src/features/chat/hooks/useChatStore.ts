import { engineManager } from '@/core/llm';
import { textToSpeech } from '@/core/speech';
import { useModelsStore } from '@/features/models';
import { getSystemPrompt } from '@/prompts';

import { createChatStore } from '../chat.store';

/** The app-wide chat store, wired to the real engine and speech. */
export const useChatStore = createChatStore({
  engine: engineManager,
  tts: textToSpeech,
  getSystemPrompt,
  getLoadedModel: () => {
    const { loadedId, loadMs } = useModelsStore.getState();
    return loadedId ? { id: loadedId, loadMs: loadMs ?? 0 } : null;
  },
});
