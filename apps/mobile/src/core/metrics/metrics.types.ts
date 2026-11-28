export type GenerationStats = {
  modelId: string;
  loadMs: number;
  /** Null when the model produced no token. */
  timeToFirstTokenMs: number | null;
  tokensPerSecond: number;
  generatedTokens: number;
};
