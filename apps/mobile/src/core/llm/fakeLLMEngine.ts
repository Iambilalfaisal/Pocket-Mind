import type { LLMEngine } from './LLMEngine';
import type { ChatMessage, EngineGeneration, LoadModelOptions } from './llm.types';

type Script = {
  tokens?: string[];
  /** The generation only ends when stop() is called. */
  hang?: boolean;
  failWith?: Error;
};

/** Scriptable LLMEngine for tests of engineManager. */
export function createFakeLLMEngine() {
  const calls = {
    load: [] as LoadModelOptions[],
    unload: 0,
    stop: 0,
    generated: [] as ChatMessage[][],
  };
  let script: Script = { tokens: ['Hello', ' world'] };
  let loadError: Error | undefined;
  let releaseHang: () => void = () => {};

  const engine: LLMEngine = {
    load: async (options) => {
      calls.load.push(options);
      if (loadError) throw loadError;
    },
    unload: async () => {
      calls.unload += 1;
    },
    generate: async ({ messages, onToken }) => {
      calls.generated.push(messages);
      if (script.failWith) throw script.failWith;
      const tokens = script.tokens ?? [];
      tokens.forEach(onToken);
      if (script.hang) await new Promise<void>((resolve) => (releaseHang = resolve));
      const result: EngineGeneration = {
        text: tokens.join(''),
        promptTokens: 10,
        generatedTokens: tokens.length,
        promptMs: 5,
        generatedMs: 1000,
      };
      return result;
    },
    stop: async () => {
      calls.stop += 1;
      releaseHang();
    },
    countTokens: async (text) => text.length,
  };

  return {
    engine,
    calls,
    setScript: (next: Script) => {
      script = next;
    },
    failNextLoadWith: (error: Error | undefined) => {
      loadError = error;
    },
  };
}
