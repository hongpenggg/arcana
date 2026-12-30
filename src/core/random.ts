/**
 * Seeded randomness. A seed is 128 bits drawn from crypto.getRandomValues and stored with
 * the reading, so a draw can be reproduced. The generator (sfc32) is fast and well
 * distributed but is not a cryptographic generator.
 */
import type { Rng } from './types.js';

const SEED_PATTERN = /^[0-9a-f]{32}$/i;
const TWO_32 = 0x1_0000_0000;

export function createSeed(): string {
  const words = crypto.getRandomValues(new Uint32Array(4));
  return Array.from(words, (w) => w.toString(16).padStart(8, '0')).join('');
}

export function isSeed(value: unknown): value is string {
  return typeof value === 'string' && SEED_PATTERN.test(value);
}

export function rngFromSeed(hex: string): Rng {
  if (!isSeed(hex)) throw new RangeError('A seed is 32 hexadecimal characters.');
  let [a, b, c, d] = [0, 8, 16, 24].map((i) => parseInt(hex.slice(i, i + 8), 16)) as [
    number,
    number,
    number,
    number,
  ];
  const next: Rng = () => {
    const t = (((a + b) | 0) + d) | 0;
    d = (d + 1) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11);
    c = (c + t) | 0;
    return (t >>> 0) / TWO_32;
  };
  // Discard early outputs so similar seeds diverge.
  for (let i = 0; i < 15; i++) next();
  return next;
}

/** Uniform integer in [0, n), by rejection sampling so no value is favoured. */
export function randomInt(rng: Rng, n: number): number {
  if (!Number.isInteger(n) || n < 1 || n > TWO_32) {
    throw new RangeError('n must be an integer from 1 to 2^32.');
  }
  const limit = TWO_32 - (TWO_32 % n);
  let x = Math.floor(rng() * TWO_32);
  while (x >= limit) x = Math.floor(rng() * TWO_32);
  return x % n;
}

/** Fisher-Yates. Returns a new array. */
export function shuffle<T>(rng: Rng, items: readonly T[]): T[] {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = randomInt(rng, i + 1);
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
}

/** True with probability p. */
export function flip(rng: Rng, p = 0.5): boolean {
  return rng() < p;
}
