export type ChatRole = 'system' | 'user' | 'assistant';

export type ChatMessage = {
  role: ChatRole;
  content: string;
};

export type LoadModelOptions = {
  /** Catalog id; only used for logs and to tell which model is loaded. */
  modelId: string;
  /** `file://` URI of a fully downloaded GGUF. */
  modelUri: string;
  contextSize: number;
};

export type GenerateOptions = {
  /** Full conversation, system prompt first. Trimmed to fit the context window. */
  messages: ChatMessage[];
  /** Upper bound for the reply; this much context is always kept free for it. */
  maxTokens: number;
  temperature?: number;
  /** Called with the reply so far, with any thinking text already removed. */
  onText: (visibleText: string) => void;
};

export type EngineGeneration = {
  text: string;
  promptTokens: number;
  generatedTokens: number;
  promptMs: number;
  generatedMs: number;
};

export type GenerationResult = EngineGeneration & {
  /** Milliseconds from the start of generation to the first streamed token. */
  firstTokenMs: number | null;
};
