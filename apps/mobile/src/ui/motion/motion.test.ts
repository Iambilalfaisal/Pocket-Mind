import { staggerDelay } from './motion';

describe('staggerDelay', () => {
  it('starts at zero and grows with the index', () => {
    expect(staggerDelay(0)).toBe(0);
    expect(staggerDelay(2)).toBeGreaterThan(staggerDelay(1));
  });

  it('stops growing for long lists', () => {
    expect(staggerDelay(50)).toBe(staggerDelay(8));
  });

  it('never returns a negative delay', () => {
    expect(staggerDelay(-3)).toBe(0);
  });
});
