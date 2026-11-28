import type { ChatMessage, EngineGeneration, LoadModelOptions } from './llm.types';

/** The seam over the inference runtime; llamaRnEngine.ts is the real implementation. */
export type LLMEngine = {
  load: (options: LoadModelOptions) => Promise<void>;
  unload: () => Promise<void>;
  generate: (options: {
    messages: ChatMessage[];
    maxTokens: number;
    temperature?: number;
    /** Raw tokens as the model emits them, thinking text included. */
    onToken: (token: string) => void;
  }) => Promise<EngineGeneration>;
  /** Ends the running generation early; `generate` then resolves with what was produced. */
  stop: () => Promise<void>;
  countTokens: (text: string) => Promise<number>;
};
