import type { SavedChat } from './chat.types';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isRole = (value: unknown): value is 'user' | 'assistant' =>
  value === 'user' || value === 'assistant';

/** Accepts only a well-formed saved chat; anything else returns null so the chat starts fresh. */
export function parseSavedChat(raw: unknown): SavedChat | null {
  if (!isRecord(raw) || !Array.isArray(raw.messages)) return null;
  if (raw.mode !== 'coach' && raw.mode !== 'general') return null;
  if (typeof raw.readAloud !== 'boolean') return null;

  const messages: SavedChat['messages'] = [];
  for (const item of raw.messages as unknown[]) {
    if (!isRecord(item) || !isRole(item.role) || typeof item.text !== 'string') return null;
    messages.push({ role: item.role, text: item.text });
  }
  return { mode: raw.mode, readAloud: raw.readAloud, messages };
}
