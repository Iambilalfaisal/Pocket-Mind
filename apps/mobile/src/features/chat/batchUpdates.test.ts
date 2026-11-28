import { createBatcher } from './batchUpdates';

describe('createBatcher', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('applies only the latest value once per interval', () => {
    const apply = jest.fn();
    const batcher = createBatcher(apply, 50);

    batcher.push('a');
    batcher.push('ab');
    batcher.push('abc');
    expect(apply).not.toHaveBeenCalled();
    jest.advanceTimersByTime(50);

    expect(apply).toHaveBeenCalledTimes(1);
    expect(apply).toHaveBeenCalledWith('abc');
  });

  it('starts a new interval after applying', () => {
    const apply = jest.fn();
    const batcher = createBatcher(apply, 50);

    batcher.push('a');
    jest.advanceTimersByTime(50);
    batcher.push('ab');
    jest.advanceTimersByTime(50);

    expect(apply.mock.calls).toEqual([['a'], ['ab']]);
  });

  it('flush applies the waiting value immediately and nothing fires later', () => {
    const apply = jest.fn();
    const batcher = createBatcher(apply, 50);

    batcher.push('a');
    batcher.flush();
    jest.advanceTimersByTime(100);

    expect(apply).toHaveBeenCalledTimes(1);
  });

  it('cancel drops the waiting value', () => {
    const apply = jest.fn();
    const batcher = createBatcher(apply, 50);

    batcher.push('a');
    batcher.cancel();
    jest.advanceTimersByTime(100);

    expect(apply).not.toHaveBeenCalled();
  });
});
