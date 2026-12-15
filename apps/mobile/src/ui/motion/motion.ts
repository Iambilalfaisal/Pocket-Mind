export const motion = {
  fast: 160,
  normal: 320,
  /** Slow, calm loops such as the idle orb. */
  breathe: 3200,
  /** The orb while the model is generating. */
  think: 900,
} as const;

const STAGGER_STEP_MS = 60;
const STAGGER_MAX_ITEMS = 8;

/** Delay for the nth item of a list, capped so long lists do not feel slow. */
export function staggerDelay(index: number): number {
  return Math.min(Math.max(index, 0), STAGGER_MAX_ITEMS) * STAGGER_STEP_MS;
}
