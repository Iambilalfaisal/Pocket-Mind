import { stripThinking } from './thinkStripper';

describe('stripThinking', () => {
  it('leaves a reply without thinking untouched', () => {
    expect(stripThinking('Hello there!')).toBe('Hello there!');
  });

  it('removes the empty block Qwen emits when thinking is off', () => {
    expect(stripThinking('<think>\n\n</think>\n\nHello!')).toBe('Hello!');
  });

  it('removes a block with content', () => {
    expect(stripThinking('<think>let me see</think>Small fix: I went home.')).toBe(
      'Small fix: I went home.',
    );
  });

  it('removes several blocks', () => {
    expect(stripThinking('a<think>x</think>b<think>y</think>c')).toBe('abc');
  });

  it('hides an unfinished block while streaming', () => {
    expect(stripThinking('Hi <think>still thinking')).toBe('Hi ');
  });

  it.each(['<', '<th', '<think'])('hides a half-written opening tag %j', (partial) => {
    expect(stripThinking(`Hi ${partial}`)).toBe('Hi ');
  });

  it('keeps a "<" that turns out not to start a tag', () => {
    expect(stripThinking('2 < 3')).toBe('2 < 3');
  });

  it('drops text before a closing tag whose opening tag was in the prompt', () => {
    expect(stripThinking('reasoning here</think>\n\nThe answer.')).toBe('The answer.');
  });

  it('returns an empty string for an empty reply', () => {
    expect(stripThinking('')).toBe('');
  });
});
