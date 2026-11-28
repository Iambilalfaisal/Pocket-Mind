import type { AppError } from '@/core/errors';
import type { GenerationStats } from '@/core/metrics';
import type { ChatMode } from '@/prompts';

export type ChatItem = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  /** Only assistant items stream. */
  streaming: boolean;
};

export type ChatState = {
  mode: ChatMode;
  readAloud: boolean;
  messages: ChatItem[];
  isGenerating: boolean;
  /** Numbers for the latest finished reply. */
  stats: GenerationStats | null;
  error: AppError | null;
  /** Switching mode starts a new conversation, because the system prompt changes. */
  setMode: (mode: ChatMode) => void;
  setReadAloud: (enabled: boolean) => void;
  send: (text: string) => Promise<void>;
  /** Ends the current reply early (and any speech); the partial reply is kept. */
  stop: () => Promise<void>;
  clear: () => Promise<void>;
  dismissError: () => void;
};
