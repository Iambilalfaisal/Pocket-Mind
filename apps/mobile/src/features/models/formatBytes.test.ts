import { formatBytes } from './formatBytes';

describe('formatBytes', () => {
  it('shows gigabytes with two decimals', () => {
    expect(formatBytes(1_280_835_840)).toBe('1.28 GB');
  });

  it('shows smaller files in whole megabytes', () => {
    expect(formatBytes(523_000_000)).toBe('523 MB');
  });
});
