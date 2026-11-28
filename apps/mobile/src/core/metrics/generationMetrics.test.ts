import { buildGenerationStats, computeTokensPerSecond } from './generationMetrics';

describe('computeTokensPerSecond', () => {
  it('divides tokens by seconds, rounded to one decimal', () => {
    expect(computeTokensPerSecond(100, 3000)).toBe(33.3);
  });

  it('is 0 when no time was measured', () => {
    expect(computeTokensPerSecond(10, 0)).toBe(0);
  });
});

describe('buildGenerationStats', () => {
  it('combines load time, first-token time and speed', () => {
    expect(
      buildGenerationStats({
        modelId: 'qwen3.5-2b',
        loadMs: 4200,
        firstTokenMs: 800,
        generatedTokens: 50,
        generatedMs: 2000,
      }),
    ).toEqual({
      modelId: 'qwen3.5-2b',
      loadMs: 4200,
      timeToFirstTokenMs: 800,
      tokensPerSecond: 25,
      generatedTokens: 50,
    });
  });

  it('keeps a missing first token as null', () => {
    const stats = buildGenerationStats({
      modelId: 'm',
      loadMs: 1,
      firstTokenMs: null,
      generatedTokens: 0,
      generatedMs: 0,
    });

    expect(stats.timeToFirstTokenMs).toBeNull();
  });
});
