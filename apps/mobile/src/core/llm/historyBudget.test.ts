import { fitHistoryToBudget } from './historyBudget';
import type { ChatMessage } from './llm.types';

// One token per character keeps the arithmetic obvious; each message also costs 8 for the template.
const countTokens = async (text: string) => text.length;
const cost = (content: string) => content.length + 8;

const system: ChatMessage = { role: 'system', content: 'sys' };
const user = (content: string): ChatMessage => ({ role: 'user', content });
const assistant = (content: string): ChatMessage => ({ role: 'assistant', content });

const fit = (messages: ChatMessage[], contextSize: number, replyTokens = 0) =>
  fitHistoryToBudget({ messages, countTokens, contextSize, replyTokens });

describe('fitHistoryToBudget', () => {
  it('keeps everything when it fits', async () => {
    const messages = [system, user('hi'), assistant('hello'), user('bye')];

    expect(await fit(messages, 1000)).toEqual(messages);
  });

  it('drops the oldest turns first and keeps the system prompt', async () => {
    const messages = [
      system,
      user('aaaa'),
      assistant('bbbb'),
      user('cccc'),
      assistant('dddd'),
      user('eeee'),
    ];
    const budget = cost('sys') + cost('cccc') + cost('dddd') + cost('eeee');

    expect(await fit(messages, budget)).toEqual([
      system,
      user('cccc'),
      assistant('dddd'),
      user('eeee'),
    ]);
  });

  it('never starts the conversation with an assistant reply', async () => {
    const messages = [system, user('aaaa'), assistant('bbbb'), user('cccc')];
    const budget = cost('sys') + cost('cccc') + cost('bbbb');

    const fitted = await fit(messages, budget);

    expect(fitted[1].role).toBe('user');
  });

  it('keeps room for the reply', async () => {
    const messages = [system, user('aaaa'), user('cccc')];
    const budgetWithoutReply = cost('sys') + cost('aaaa') + cost('cccc');

    const fitted = await fit(messages, budgetWithoutReply + 10, 11);

    expect(fitted).toEqual([system, user('cccc')]);
  });

  it('keeps the latest message even if older turns are all dropped', async () => {
    const messages = [system, user('old old old'), user('new')];

    expect(await fit(messages, cost('sys') + cost('new'))).toEqual([system, user('new')]);
  });

  it('throws LLM_CONTEXT_OVERFLOW when the system prompt and latest message do not fit', async () => {
    await expect(fit([system, user('too long for this')], 20)).rejects.toMatchObject({
      code: 'LLM_CONTEXT_OVERFLOW',
    });
  });
});
