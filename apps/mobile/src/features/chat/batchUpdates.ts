/**
 * Collapses a rapid stream of values into at most one `apply` per interval, always with the
 * latest value, so token streaming does not re-render the screen on every token.
 */
export function createBatcher<T>(apply: (value: T) => void, intervalMs: number) {
  let pending: { value: T } | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;

  const clearTimer = () => {
    if (timer) clearTimeout(timer);
    timer = null;
  };

  const flush = () => {
    clearTimer();
    if (!pending) return;
    const { value } = pending;
    pending = null;
    apply(value);
  };

  return {
    push: (value: T) => {
      pending = { value };
      if (!timer) timer = setTimeout(flush, intervalMs);
    },
    /** Applies any waiting value now. */
    flush,
    /** Drops any waiting value. */
    cancel: () => {
      clearTimer();
      pending = null;
    },
  };
}
