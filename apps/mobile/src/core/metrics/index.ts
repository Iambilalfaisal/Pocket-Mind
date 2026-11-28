// Turns raw generation timings into the numbers shown on the stats line.
// Not responsible for measuring them (core/llm) or displaying them (features/chat).
export { buildGenerationStats, computeTokensPerSecond } from './generationMetrics';
export type { GenerationStats } from './metrics.types';
