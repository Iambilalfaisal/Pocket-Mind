import { AppError } from '@/core/errors';
import { createLogger } from '@/core/logging';

import { fitHistoryToBudget } from './historyBudget';
import type { LLMEngine } from './LLMEngine';
import { busyError, generationFailedError, loadFailedError, notLoadedError } from './llm.errors';
import type { GenerateOptions, GenerationResult, LoadModelOptions } from './llm.types';
import { stripThinking } from './thinkStripper';

const log = createLogger('core/llm');

export type EngineManager = {
  /** Replaces any loaded model. Resolves with the load time in milliseconds. */
  loadModel: (options: LoadModelOptions) => Promise<number>;
  unload: () => Promise<void>;
  generate: (options: GenerateOptions) => Promise<GenerationResult>;
  /** Ends the running generation early; does nothing when idle. */
  stop: () => Promise<void>;
  getLoadedModelId: () => string | null;
};

type Loaded = { modelId: string; contextSize: number };

/** Owns the single engine: one model loaded and one generation running at a time. */
export function createEngineManager(engine: LLMEngine): EngineManager {
  let loaded: Loaded | null = null;
  let activity: 'idle' | 'loading' | 'generating' = 'idle';

  const claim = (next: 'loading' | 'generating') => {
    if (activity !== 'idle') throw busyError();
    activity = next;
  };

  const toAppError = (error: unknown, wrap: (cause: unknown) => AppError) =>
    error instanceof AppError ? error : wrap(error);

  return {
    loadModel: async (options) => {
      claim('loading');
      try {
        if (loaded) {
          await engine.unload();
          loaded = null;
        }
        log.info('model load start', {
          modelId: options.modelId,
          contextSize: options.contextSize,
        });
        const startedAt = Date.now();
        try {
          await engine.load(options);
        } catch (error) {
          const appError = toAppError(error, loadFailedError);
          log.error('model load failed', appError);
          throw appError;
        }
        const loadMs = Date.now() - startedAt;
        loaded = { modelId: options.modelId, contextSize: options.contextSize };
        log.info('model load end', { modelId: options.modelId, loadMs });
        return loadMs;
      } finally {
        activity = 'idle';
      }
    },

    unload: async () => {
      claim('loading');
      try {
        await engine.unload();
        loaded = null;
        log.info('model unloaded');
      } finally {
        activity = 'idle';
      }
    },

    generate: async ({ messages, maxTokens, temperature, onText }) => {
      if (!loaded) throw notLoadedError();
      claim('generating');
      try {
        const fitted = await fitHistoryToBudget({
          messages,
          countTokens: engine.countTokens,
          contextSize: loaded.contextSize,
          replyTokens: maxTokens,
        });
        log.info('generation start', {
          messageCount: fitted.length,
          droppedCount: messages.length - fitted.length,
        });

        const startedAt = Date.now();
        let firstTokenMs: number | null = null;
        let rawText = '';
        const generation = await engine.generate({
          messages: fitted,
          maxTokens,
          temperature,
          onToken: (token) => {
            if (firstTokenMs === null) {
              firstTokenMs = Date.now() - startedAt;
              log.info('first token', { firstTokenMs });
            }
            rawText += token;
            onText(stripThinking(rawText));
          },
        });

        const tokensPerSecond =
          generation.generatedMs > 0
            ? generation.generatedTokens / (generation.generatedMs / 1000)
            : 0;
        log.info('generation end', {
          generatedTokens: generation.generatedTokens,
          tokensPerSecond: Math.round(tokensPerSecond * 10) / 10,
          replyLength: generation.text.length,
        });
        return { ...generation, text: stripThinking(generation.text), firstTokenMs };
      } catch (error) {
        const appError = toAppError(error, generationFailedError);
        log.error('generation failed', appError);
        throw appError;
      } finally {
        activity = 'idle';
      }
    },

    stop: async () => {
      if (activity === 'generating') await engine.stop();
    },

    getLoadedModelId: () => loaded?.modelId ?? null,
  };
}
