import { describe, expect, it } from 'vitest';
import { createSeed, flip, isSeed, randomInt, rngFromSeed, shuffle } from './random.js';

const SEED = '0123456789abcdef0123456789abcdef';

describe('seeds', () => {
  it('creates distinct 128-bit hex seeds', () => {
    const seeds = new Set(Array.from({ length: 200 }, createSeed));
    expect(seeds.size).toBe(200);
    for (const s of seeds) expect(isSeed(s)).toBe(true);
  });

  it('reproduces a sequence from the same seed and differs for another', () => {
    const take = (seed: string) => Array.from({ length: 20 }, rngFromSeed(seed));
    expect(take(SEED)).toEqual(take(SEED));
    expect(take(SEED)).not.toEqual(take(`${SEED.slice(0, -1)}e`));
  });

  it('rejects malformed seeds', () => {
    expect(() => rngFromSeed('xyz')).toThrow(RangeError);
    expect(() => rngFromSeed('')).toThrow(RangeError);
  });
});

describe('helpers', () => {
  it('randomInt covers the range roughly evenly', () => {
    const rng = rngFromSeed(SEED);
    const counts = new Array<number>(7).fill(0);
    for (let i = 0; i < 70_000; i++) counts[randomInt(rng, 7)]! += 1;
    for (const c of counts) expect(Math.abs(c - 10_000)).toBeLessThan(500);
  });

  it('randomInt rejects values in the biased tail', () => {
    // 2^32 % 3 is 1, so the single top value must be redrawn.
    const values = [0xffffffff / 2 ** 32, 5 / 2 ** 32];
    expect(randomInt(() => values.shift()!, 3)).toBe(2);
    expect(values).toHaveLength(0);
  });

  it('randomInt rejects a bad bound', () => {
    expect(() => randomInt(rngFromSeed(SEED), 0)).toThrow(RangeError);
    expect(() => randomInt(rngFromSeed(SEED), 1.5)).toThrow(RangeError);
  });

  it('shuffle keeps every item once and leaves the input alone', () => {
    const input = Array.from({ length: 78 }, (_, i) => i);
    const out = shuffle(rngFromSeed(SEED), input);
    expect(out).not.toEqual(input);
    expect([...out].sort((a, b) => a - b)).toEqual(input);
    expect(input[0]).toBe(0);
  });

  it('flip follows the probability', () => {
    const rng = rngFromSeed(SEED);
    let hits = 0;
    for (let i = 0; i < 20_000; i++) if (flip(rng, 0.25)) hits++;
    expect(hits / 20_000).toBeCloseTo(0.25, 1);
    expect(flip(rng, 0)).toBe(false);
    expect(flip(rng, 1)).toBe(true);
  });
});
