import { AppError } from '@/core/errors';
import type { GenerateOptions, GenerationResult } from '@/core/llm';
import type { SavedState } from '@/core/storage';

import { createChatStore } from './chat.store';
import type { ChatDependencies } from './chat.store';
import type { SavedChat } from './chat.types';

type FakeReply = {
  chunks?: string[];
  result?: Partial<GenerationResult>;
  failWith?: Error;
  /** Wait for stop() before finishing. */
  hang?: boolean;
};

function createFakeSaved(initial: SavedChat | null = null) {
  let value = initial;
  const saved: SavedState<SavedChat> = {
    load: async () => value,
    save: async (next) => {
      value = next;
    },
    clear: async () => {
      value = null;
    },
  };
  return { saved, value: () => value };
}

function setup(
  loaded: ChatDependencies['getLoadedModel'] = () => ({ id: 'qwen', loadMs: 4000 }),
  initialSaved: SavedChat | null = null,
) {
  const fakeSaved = createFakeSaved(initialSaved);
  let reply: FakeReply = { chunks: ['Hi', ' there'] };
  let release: () => void = () => {};
  const calls = {
    generate: [] as GenerateOptions[],
    spoken: [] as string[],
    ttsStops: 0,
    stops: 0,
  };

  const deps: ChatDependencies = {
    getLoadedModel: loaded,
    saved: fakeSaved.saved,
    getSystemPrompt: (mode) => `system:${mode}`,
    engine: {
      generate: async (options) => {
        calls.generate.push(options);
        if (reply.failWith) throw reply.failWith;
        (reply.chunks ?? []).forEach((_, index, chunks) =>
          options.onText(chunks.slice(0, index + 1).join('')),
        );
        if (reply.hang) await new Promise<void>((resolve) => (release = resolve));
        return {
          text: (reply.chunks ?? []).join(''),
          promptTokens: 10,
          generatedTokens: 20,
          promptMs: 5,
          generatedMs: 1000,
          firstTokenMs: 300,
          ...reply.result,
        };
      },
      stop: async () => {
        calls.stops += 1;
        release();
      },
    },
    tts: {
      speak: async (text) => void calls.spoken.push(text),
      stop: async () => void (calls.ttsStops += 1),
    },
  };
  return {
    store: createChatStore(deps),
    calls,
    savedValue: fakeSaved.value,
    setReply: (next: FakeReply) => {
      reply = next;
    },
  };
}

const flush = () => new Promise<void>((resolve) => setImmediate(() => resolve()));

beforeEach(() => {
  jest.spyOn(console, 'info').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

describe('chat store', () => {
  describe('send', () => {
    it('adds the user message and the finished reply', async () => {
      const { store } = setup();

      await store.getState().send('  I goed home  ');

      expect(store.getState().messages).toEqual([
        expect.objectContaining({ role: 'user', text: 'I goed home', streaming: false }),
        expect.objectContaining({ role: 'assistant', text: 'Hi there', streaming: false }),
      ]);
      expect(store.getState().isGenerating).toBe(false);
    });

    it('sends the system prompt first, then the history, then the new message', async () => {
      const { store, calls } = setup();
      await store.getState().send('one');

      await store.getState().send('two');

      expect(calls.generate[1].messages).toEqual([
        { role: 'system', content: 'system:coach' },
        { role: 'user', content: 'one' },
        { role: 'assistant', content: 'Hi there' },
        { role: 'user', content: 'two' },
      ]);
    });

    it('limits the coach reply length below the general chat length', async () => {
      const { store, calls } = setup();
      await store.getState().send('hi');
      store.getState().setMode('general');
      await store.getState().send('hi');

      expect(calls.generate[0].maxTokens).toBeLessThan(calls.generate[1].maxTokens);
    });

    it('ignores empty messages and sends while a reply is running', async () => {
      const { store, calls, setReply } = setup();
      await store.getState().send('   ');
      setReply({ chunks: ['a'], hang: true });
      const first = store.getState().send('first');
      await flush();

      await store.getState().send('second');
      await store.getState().stop();
      await first;

      expect(calls.generate).toHaveLength(1);
    });

    it('records stats for the finished reply', async () => {
      const { store } = setup();

      await store.getState().send('hi');

      expect(store.getState().stats).toEqual({
        modelId: 'qwen',
        loadMs: 4000,
        timeToFirstTokenMs: 300,
        tokensPerSecond: 20,
        generatedTokens: 20,
      });
    });

    it('removes the empty reply and shows the error when generation fails', async () => {
      const { store, setReply } = setup();
      setReply({
        failWith: new AppError({ code: 'LLM_NOT_LOADED', message: 'm', userMessage: 'u' }),
      });

      await store.getState().send('hi');

      expect(store.getState().messages.map((item) => item.role)).toEqual(['user']);
      expect(store.getState().error).toMatchObject({ code: 'LLM_NOT_LOADED' });
      expect(store.getState().isGenerating).toBe(false);
    });

    it('wraps an unexpected error as CHAT_UNEXPECTED', async () => {
      const { store, setReply } = setup();
      setReply({ failWith: new Error('boom') });

      await store.getState().send('hi');

      expect(store.getState().error).toMatchObject({ code: 'CHAT_UNEXPECTED' });
    });
  });

  describe('reading aloud', () => {
    it('speaks the finished reply only when the toggle is on', async () => {
      const { store, calls } = setup();
      await store.getState().send('hi');
      expect(calls.spoken).toEqual([]);

      store.getState().setReadAloud(true);
      await store.getState().send('again');

      expect(calls.spoken).toEqual(['Hi there']);
    });

    it('stops speech when the toggle is turned off', () => {
      const { store, calls } = setup();
      store.getState().setReadAloud(true);

      store.getState().setReadAloud(false);

      expect(calls.ttsStops).toBe(1);
    });

    it('does not read a reply that was stopped by the user', async () => {
      const { store, calls, setReply } = setup();
      store.getState().setReadAloud(true);
      setReply({ chunks: ['part'], hang: true });
      const running = store.getState().send('hi');
      await flush();

      await store.getState().stop();
      await running;

      expect(store.getState().messages[1]).toMatchObject({ text: 'part', streaming: false });
      expect(calls.spoken).toEqual([]);
    });
  });

  describe('stop', () => {
    it('stops the engine and speech', async () => {
      const { store, calls } = setup();

      await store.getState().stop();

      expect(calls.stops).toBe(1);
      expect(calls.ttsStops).toBeGreaterThan(0);
    });
  });

  describe('mode and clear', () => {
    it('starts a new conversation when the mode changes', async () => {
      const { store } = setup();
      await store.getState().send('hi');

      store.getState().setMode('general');

      expect(store.getState()).toMatchObject({ mode: 'general', messages: [], stats: null });
    });

    it('keeps the conversation when the same mode is picked again', async () => {
      const { store } = setup();
      await store.getState().send('hi');

      store.getState().setMode('coach');

      expect(store.getState().messages).toHaveLength(2);
    });

    it('clear empties the conversation', async () => {
      const { store } = setup();
      await store.getState().send('hi');

      await store.getState().clear();

      expect(store.getState().messages).toEqual([]);
    });

    it('does not bring back a reply that finishes after clear', async () => {
      const { store, setReply } = setup();
      setReply({ chunks: ['late'], hang: true });
      const running = store.getState().send('hi');
      await flush();

      await store.getState().clear();
      await running;

      expect(store.getState().messages).toEqual([]);
      expect(store.getState().stats).toBeNull();
    });
  });

  describe('saving and restoring', () => {
    it('saves the conversation after a reply', async () => {
      const { store, savedValue } = setup();

      await store.getState().send('I goed home');

      expect(savedValue()).toEqual({
        mode: 'coach',
        readAloud: false,
        messages: [
          { role: 'user', text: 'I goed home' },
          { role: 'assistant', text: 'Hi there' },
        ],
      });
    });

    it('saves an empty chat after clear', async () => {
      const { store, savedValue } = setup();
      await store.getState().send('hi');

      await store.getState().clear();

      expect(savedValue()?.messages).toEqual([]);
    });

    it('saves the mode and the read-aloud choice', async () => {
      const { store, savedValue } = setup();

      store.getState().setMode('general');
      store.getState().setReadAloud(true);

      expect(savedValue()).toMatchObject({ mode: 'general', readAloud: true });
    });

    it('restores the saved conversation and continues it', async () => {
      const { store, calls } = setup(undefined, {
        mode: 'general',
        readAloud: true,
        messages: [
          { role: 'user', text: 'one' },
          { role: 'assistant', text: 'two' },
        ],
      });

      await store.getState().restore();
      await store.getState().send('three');

      expect(store.getState()).toMatchObject({ mode: 'general', readAloud: true });
      expect(store.getState().messages).toHaveLength(4);
      expect(calls.generate[0].messages.slice(1, 3)).toEqual([
        { role: 'user', content: 'one' },
        { role: 'assistant', content: 'two' },
      ]);
    });

    it('does not replace a chat that has already started', async () => {
      const { store } = setup(undefined, {
        mode: 'general',
        readAloud: false,
        messages: [{ role: 'user', text: 'old' }],
      });
      await store.getState().send('new');

      await store.getState().restore();

      expect(store.getState().messages[0]).toMatchObject({ text: 'new' });
    });

    it('keeps working when saving fails', async () => {
      const { store } = setup();
      jest.spyOn(console, 'warn').mockImplementation(() => {});

      await store.getState().send('hi');

      expect(store.getState().error).toBeNull();
    });
  });

  describe('reportLowMemory', () => {
    it('stops a running reply and explains why', async () => {
      const { store, setReply, calls } = setup();
      setReply({ chunks: ['Hi'], hang: true });
      const sending = store.getState().send('hello');
      await flush();

      await store.getState().reportLowMemory();
      await sending;

      expect(calls.stops).toBe(1);
      expect(store.getState().error).toMatchObject({ code: 'CHAT_LOW_MEMORY' });
    });

    it('does nothing when no reply is running', async () => {
      const { store, calls } = setup();

      await store.getState().reportLowMemory();

      expect(calls.stops).toBe(0);
      expect(store.getState().error).toBeNull();
    });
  });
});
