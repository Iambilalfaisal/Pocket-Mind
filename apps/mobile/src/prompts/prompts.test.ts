import { coachPromptV1 } from './coach.v1';
import { getSystemPrompt } from './index';

describe('getSystemPrompt', () => {
  it('returns a different prompt for each mode', () => {
    expect(getSystemPrompt('coach')).not.toBe(getSystemPrompt('general'));
  });

  it('gives the coach every rule from the product brief', () => {
    const coach = getSystemPrompt('coach');

    expect(coach).toContain('aged 11 to 16');
    expect(coach).toContain('under 60 words');
    expect(coach).toContain('"Small fix:"');
    expect(coach).toContain('one simple question');
    expect(coach).toMatch(/never do the student's homework/i);
  });

  it('serves the current version of each prompt', () => {
    expect(getSystemPrompt('coach')).toBe(coachPromptV1.text);
  });
});
