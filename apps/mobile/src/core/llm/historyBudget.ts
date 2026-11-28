import { contextOverflowError } from './llm.errors';
import type { ChatMessage } from './llm.types';

/** Chat templates wrap every message in role markers; this is a generous estimate of them. */
const TEMPLATE_TOKENS_PER_MESSAGE = 8;

type FitOptions = {
  messages: ChatMessage[];
  countTokens: (text: string) => Promise<number>;
  contextSize: number;
  /** Context kept free for the model's reply. */
  replyTokens: number;
};

/**
 * Drops the oldest turns until the conversation fits the context window.
 * System messages and the latest message are always kept; throws LLM_CONTEXT_OVERFLOW
 * when even those do not fit.
 */
export async function fitHistoryToBudget({
  messages,
  countTokens,
  contextSize,
  replyTokens,
}: FitOptions): Promise<ChatMessage[]> {
  const costs = await Promise.all(
    messages.map(
      async (message) => (await countTokens(message.content)) + TEMPLATE_TOKENS_PER_MESSAGE,
    ),
  );
  const budget = contextSize - replyTokens;

  const system = messages.filter((message) => message.role === 'system');
  const systemCost = costs.reduce(
    (sum, cost, index) => (messages[index].role === 'system' ? sum + cost : sum),
    0,
  );
  const turns = messages
    .map((message, index) => ({ message, cost: costs[index] }))
    .filter(({ message }) => message.role !== 'system');

  const latest = turns.at(-1);
  const mustKeep = systemCost + (latest?.cost ?? 0);
  if (mustKeep > budget) throw contextOverflowError(mustKeep, budget);

  const kept: ChatMessage[] = latest ? [latest.message] : [];
  let used = mustKeep;
  for (const { message, cost } of turns.slice(0, -1).reverse()) {
    if (used + cost > budget) break;
    kept.unshift(message);
    used += cost;
  }
  while (kept.length > 1 && kept[0].role === 'assistant') kept.shift();

  return [...system, ...kept];
}
