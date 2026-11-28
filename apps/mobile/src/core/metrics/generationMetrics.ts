import type { GenerationStats } from './metrics.types';

export function computeTokensPerSecond(generatedTokens: number, generatedMs: number): number {
  if (generatedMs <= 0) return 0;
  return Math.round((generatedTokens / (generatedMs / 1000)) * 10) / 10;
}

type StatsInput = {
  modelId: string;
  loadMs: number;
  firstTokenMs: number | null;
  generatedTokens: number;
  generatedMs: number;
};

export function buildGenerationStats(input: StatsInput): GenerationStats {
  return {
    modelId: input.modelId,
    loadMs: input.loadMs,
    timeToFirstTokenMs: input.firstTokenMs,
    tokensPerSecond: computeTokensPerSecond(input.generatedTokens, input.generatedMs),
    generatedTokens: input.generatedTokens,
  };
}
