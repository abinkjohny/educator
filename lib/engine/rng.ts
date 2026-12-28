export interface SeededRng {
  /** Returns a deterministic pseudo-random float in [0, 1). */
  readonly next: () => number;
  /** Returns a deterministic integer in [min, max] inclusive. */
  readonly nextInt: (min: number, max: number) => number;
}

/**
 * Compact deterministic Mulberry32 PRNG for reproducible optimization and
 * stochastic search experiments (M7) and tests.
 */
export function createSeededRng(seed: number): SeededRng {
  let state = seed >>> 0;

  const next = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  return {
    next,
    nextInt(min: number, max: number): number {
      if (max < min) {
        throw new Error(`Invalid integer range: [${min}, ${max}]`);
      }
      return Math.floor(next() * (max - min + 1)) + min;
    },
  };
}
