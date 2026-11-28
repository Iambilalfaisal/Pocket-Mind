export type ChatMode = 'coach' | 'general';

export type SystemPrompt = {
  /** Bump the version when the wording changes so results stay comparable. */
  version: number;
  text: string;
};
