import { BuildInfo, initLlama } from 'llama.rn';
import type { LlamaContext } from 'llama.rn';
import { version as llamaRnVersion } from 'llama.rn/package.json';

import { notLoadedError } from './llm.errors';
import type { LLMEngine } from './LLMEngine';

/** Offload every layer to the GPU (Metal on iOS); llama.cpp clamps this to the model's layer count. */
const ALL_GPU_LAYERS = 99;

/** Shown on the Diagnostics screen so a log can be tied to an exact runtime. */
export const llamaRnRuntimeInfo = `llama.rn ${llamaRnVersion} (llama.cpp build ${BuildInfo.number}, ${BuildInfo.commit})`;

/**
 * The only file that imports llama.rn. Kept thin on purpose: all decisions live in
 * engineManager.ts and historyBudget.ts, which are tested against a fake LLMEngine.
 */
export function createLlamaRnEngine(): LLMEngine {
  let context: LlamaContext | null = null;

  const requireContext = () => {
    if (!context) throw notLoadedError();
    return context;
  };

  return {
    load: async ({ modelUri, contextSize }) => {
      context = await initLlama({
        model: modelUri,
        n_ctx: contextSize,
        n_gpu_layers: ALL_GPU_LAYERS,
      });
    },

    unload: async () => {
      const current = context;
      context = null;
      await current?.release();
    },

    generate: async ({ messages, maxTokens, temperature, onToken }) => {
      const result = await requireContext().completion(
        {
          messages,
          n_predict: maxTokens,
          temperature,
          // Qwen3.5 must not think; stripThinking() is the second line of defence.
          enable_thinking: false,
        },
        ({ token }) => onToken(token),
      );
      return {
        text: result.text,
        promptTokens: result.timings.prompt_n,
        generatedTokens: result.timings.predicted_n,
        promptMs: result.timings.prompt_ms,
        generatedMs: result.timings.predicted_ms,
      };
    },

    stop: () => requireContext().stopCompletion(),

    countTokens: async (text) => (await requireContext().tokenize(text)).tokens.length,
  };
}
