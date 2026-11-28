import { logBuffer } from '@/core/logging';

import { createEngineManager } from './engineManager';
import { createFakeLLMEngine } from './fakeLLMEngine';

const model = { modelId: 'qwen3.5-2b', modelUri: 'file:///models/q.gguf', contextSize: 2048 };
const messages = [
  { role: 'system' as const, content: 'You are a coach.' },
  { role: 'user' as const, content: 'hi' },
];
const flush = () => new Promise<void>((resolve) => setImmediate(() => resolve()));

function setup() {
  const fake = createFakeLLMEngine();
  return { ...fake, manager: createEngineManager(fake.engine) };
}

describe('createEngineManager', () => {
  beforeEach(() => {
    logBuffer.clear();
    jest.spyOn(console, 'info').mockImplementation(() => {});
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => jest.restoreAllMocks());

  describe('loading', () => {
    it('loads a model and reports its id', async () => {
      const { manager, calls } = setup();

      await manager.loadModel(model);

      expect(manager.getLoadedModelId()).toBe('qwen3.5-2b');
      expect(calls.load).toEqual([model]);
    });

    it('releases the old model before loading another', async () => {
      const { manager, calls } = setup();
      await manager.loadModel(model);

      await manager.loadModel({ ...model, modelId: 'qwen2.5-1.5b' });

      expect(calls.unload).toBe(1);
      expect(manager.getLoadedModelId()).toBe('qwen2.5-1.5b');
    });

    it('maps a load failure to LLM_LOAD_FAILED and leaves nothing loaded', async () => {
      const { manager, failNextLoadWith } = setup();
      failNextLoadWith(new Error('out of memory'));

      await expect(manager.loadModel(model)).rejects.toMatchObject({ code: 'LLM_LOAD_FAILED' });
      expect(manager.getLoadedModelId()).toBeNull();
    });

    it('can load again after a failure', async () => {
      const { manager, failNextLoadWith } = setup();
      failNextLoadWith(new Error('out of memory'));
      await manager.loadModel(model).catch(() => {});
      failNextLoadWith(undefined);

      await manager.loadModel(model);

      expect(manager.getLoadedModelId()).toBe('qwen3.5-2b');
    });

    it('unload clears the loaded model', async () => {
      const { manager } = setup();
      await manager.loadModel(model);

      await manager.unload();

      expect(manager.getLoadedModelId()).toBeNull();
    });
  });

  describe('generating', () => {
    it('refuses to generate before a model is loaded', async () => {
      const { manager } = setup();

      await expect(
        manager.generate({ messages, maxTokens: 50, onText: () => {} }),
      ).rejects.toMatchObject({ code: 'LLM_NOT_LOADED' });
    });

    it('streams the visible text and returns the result with first-token timing', async () => {
      const { manager } = setup();
      await manager.loadModel(model);
      const seen: string[] = [];

      const result = await manager.generate({
        messages,
        maxTokens: 50,
        onText: (text) => seen.push(text),
      });

      expect(seen).toEqual(['Hello', 'Hello world']);
      expect(result).toMatchObject({ text: 'Hello world', generatedTokens: 2 });
      expect(result.firstTokenMs).not.toBeNull();
    });

    it('hides thinking text from the stream and the result', async () => {
      const { manager, setScript } = setup();
      await manager.loadModel(model);
      setScript({ tokens: ['<think>', 'hmm', '</think>', 'Hi!'] });
      const seen: string[] = [];

      const result = await manager.generate({
        messages,
        maxTokens: 50,
        onText: (text) => seen.push(text),
      });

      expect(seen.every((text) => !text.includes('think') && !text.includes('hmm'))).toBe(true);
      expect(seen.at(-1)).toBe('Hi!');
      expect(result.text).toBe('Hi!');
    });

    it('trims history to the context window before calling the engine', async () => {
      const { manager, calls } = setup();
      await manager.loadModel({ ...model, contextSize: 100 });
      const long = [
        messages[0],
        { role: 'user' as const, content: 'x'.repeat(50) },
        { role: 'assistant' as const, content: 'y'.repeat(50) },
        { role: 'user' as const, content: 'latest' },
      ];

      await manager.generate({ messages: long, maxTokens: 20, onText: () => {} });

      expect(calls.generated[0]).toEqual([messages[0], long[3]]);
    });

    it('maps an engine error to LLM_GENERATION_FAILED and allows the next generation', async () => {
      const { manager, setScript } = setup();
      await manager.loadModel(model);
      setScript({ failWith: new Error('native crash') });

      await expect(
        manager.generate({ messages, maxTokens: 50, onText: () => {} }),
      ).rejects.toMatchObject({ code: 'LLM_GENERATION_FAILED' });

      setScript({ tokens: ['ok'] });
      const result = await manager.generate({ messages, maxTokens: 50, onText: () => {} });
      expect(result.text).toBe('ok');
    });

    it('allows only one generation at a time', async () => {
      const { manager, setScript } = setup();
      await manager.loadModel(model);
      setScript({ tokens: ['a'], hang: true });
      const first = manager.generate({ messages, maxTokens: 50, onText: () => {} });
      await flush();

      await expect(
        manager.generate({ messages, maxTokens: 50, onText: () => {} }),
      ).rejects.toMatchObject({ code: 'LLM_BUSY' });
      await expect(manager.loadModel(model)).rejects.toMatchObject({ code: 'LLM_BUSY' });

      await manager.stop();
      await first;
    });

    it('stop ends the running generation with what was produced so far', async () => {
      const { manager, setScript, calls } = setup();
      await manager.loadModel(model);
      setScript({ tokens: ['partial'], hang: true });
      const running = manager.generate({ messages, maxTokens: 50, onText: () => {} });
      await flush();

      await manager.stop();

      expect((await running).text).toBe('partial');
      expect(calls.stop).toBe(1);
    });

    it('stop does nothing when idle', async () => {
      const { manager, calls } = setup();
      await manager.loadModel(model);

      await manager.stop();

      expect(calls.stop).toBe(0);
    });
  });

  it('logs lifecycle events without message text', async () => {
    const { manager } = setup();
    await manager.loadModel(model);
    await manager.generate({ messages, maxTokens: 50, onText: () => {} });

    const logged = logBuffer.entries().map((entry) => entry.message);

    expect(logged).toEqual([
      'model load start',
      'model load end',
      'generation start',
      'first token',
      'generation end',
    ]);
    expect(JSON.stringify(logBuffer.entries())).not.toContain('Hello');
  });
});
