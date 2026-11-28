// Versioned system prompts for each chat mode.
// Not responsible for sending them to the model (core/llm) or for choosing the mode (features/chat).
import { coachPromptV1 } from './coach.v1';
import { generalPromptV1 } from './general.v1';
import type { ChatMode } from './prompts.types';

export type { ChatMode, SystemPrompt } from './prompts.types';

const currentPrompts = { coach: coachPromptV1, general: generalPromptV1 } as const;

export function getSystemPrompt(mode: ChatMode): string {
  return currentPrompts[mode].text;
}
