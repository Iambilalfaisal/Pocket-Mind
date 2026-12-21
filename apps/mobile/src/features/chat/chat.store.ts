import { create } from 'zustand';

import { AppError } from '@/core/errors';
import type { ChatMessage, EngineManager } from '@/core/llm';
import { createLogger } from '@/core/logging';
import { buildGenerationStats } from '@/core/metrics';
import type { TextToSpeech } from '@/core/speech';
import type { SavedState } from '@/core/storage';
import type { ChatMode } from '@/prompts';

import { createBatcher } from './batchUpdates';
import { lowMemoryError, unexpectedError } from './chat.errors';
import type { ChatItem, ChatState, SavedChat } from './chat.types';

const log = createLogger('features/chat');

const STREAM_UPDATE_MS = 50;
const TEMPERATURE = 0.7;
/** The coach keeps replies under 60 words, so it needs far less room than general chat. */
const MAX_REPLY_TOKENS: Record<ChatMode, number> = { coach: 160, general: 512 };

export type ChatDependencies = {
  engine: Pick<EngineManager, 'generate' | 'stop'>;
  tts: TextToSpeech;
  getSystemPrompt: (mode: ChatMode) => string;
  /** The model currently loaded on the Models screen, or null. */
  getLoadedModel: () => { id: string; loadMs: number } | null;
  /** The conversation and settings, kept so a restart does not lose them. */
  saved: SavedState<SavedChat>;
};

const asAppError = (error: unknown): AppError =>
  error instanceof AppError ? error : unexpectedError(error);

export function createChatStore({
  engine,
  tts,
  getSystemPrompt,
  getLoadedModel,
  saved,
}: ChatDependencies) {
  let nextId = 0;
  const newId = () => `message-${(nextId += 1)}`;
  let stopRequested = false;

  return create<ChatState>()((set, get) => {
    const updateItem = (id: string, changes: Partial<ChatItem>) =>
      set((state) => ({
        messages: state.messages.map((item) => (item.id === id ? { ...item, ...changes } : item)),
      }));

    const removeItem = (id: string) =>
      set((state) => ({ messages: state.messages.filter((item) => item.id !== id) }));

    const speak = (text: string) => {
      tts.speak(text).catch((error: unknown) => {
        const appError = asAppError(error);
        log.error('reading aloud failed', appError);
        set({ error: appError });
      });
    };

    /** Saving is a convenience: a failure is already logged, so it is not shown. */
    const persist = () => {
      const { mode, readAloud, messages } = get();
      saved
        .save({
          mode,
          readAloud,
          messages: messages.map(({ role, text }) => ({ role, text })),
        })
        .catch(() => {});
    };

    const stop = async () => {
      stopRequested = true;
      await tts.stop();
      await engine.stop();
    };

    return {
      mode: 'coach',
      readAloud: false,
      messages: [],
      isGenerating: false,
      stats: null,
      error: null,

      setMode: (mode) => {
        if (get().isGenerating || mode === get().mode) return;
        set({ mode, messages: [], stats: null, error: null });
        persist();
      },

      setReadAloud: (enabled) => {
        set({ readAloud: enabled });
        if (!enabled) void tts.stop();
        persist();
      },

      restore: async () => {
        const chat = await saved.load();
        if (!chat || get().messages.length > 0 || get().isGenerating) return;
        set({
          mode: chat.mode,
          readAloud: chat.readAloud,
          messages: chat.messages.map((message, index) => ({
            ...message,
            id: `restored-${index}`,
            streaming: false,
          })),
        });
      },

      send: async (text) => {
        const content = text.trim();
        if (content === '' || get().isGenerating) return;

        stopRequested = false;
        await tts.stop();
        const history: ChatMessage[] = get().messages.map(({ role, text: itemText }) => ({
          role,
          content: itemText,
        }));
        const assistantId = newId();
        set((state) => ({
          messages: [
            ...state.messages,
            { id: newId(), role: 'user', text: content, streaming: false },
            { id: assistantId, role: 'assistant', text: '', streaming: true },
          ],
          isGenerating: true,
          error: null,
        }));

        const batcher = createBatcher<string>(
          (visibleText) => updateItem(assistantId, { text: visibleText }),
          STREAM_UPDATE_MS,
        );
        try {
          const result = await engine.generate({
            messages: [
              { role: 'system', content: getSystemPrompt(get().mode) },
              ...history,
              { role: 'user', content },
            ],
            maxTokens: MAX_REPLY_TOKENS[get().mode],
            temperature: TEMPERATURE,
            onText: batcher.push,
          });
          batcher.cancel();

          const stillShown = get().messages.some((item) => item.id === assistantId);
          if (!stillShown) return;
          if (result.text === '') {
            removeItem(assistantId);
            return;
          }
          updateItem(assistantId, { text: result.text, streaming: false });
          const loaded = getLoadedModel();
          set({
            stats: buildGenerationStats({
              modelId: loaded?.id ?? 'unknown',
              loadMs: loaded?.loadMs ?? 0,
              firstTokenMs: result.firstTokenMs,
              generatedTokens: result.generatedTokens,
              generatedMs: result.generatedMs,
            }),
          });
          if (get().readAloud && !stopRequested) speak(result.text);
        } catch (error) {
          batcher.cancel();
          removeItem(assistantId);
          const appError = asAppError(error);
          log.error('chat turn failed', appError);
          set({ error: appError });
        } finally {
          set({ isGenerating: false });
          persist();
        }
      },

      stop,

      reportLowMemory: async () => {
        if (!get().isGenerating) return;
        log.warn('low memory warning during a reply, stopping it');
        await stop();
        set({ error: lowMemoryError() });
      },

      clear: async () => {
        await stop();
        set({ messages: [], stats: null, error: null });
        persist();
      },

      dismissError: () => set({ error: null }),
    };
  });
}
