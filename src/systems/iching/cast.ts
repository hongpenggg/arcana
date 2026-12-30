/** The two casting procedures. Lines are always produced bottom first. */
import { flip, randomInt } from '../../core/random.js';
import type { IChingResult, LineValue, Rng } from '../../core/types.js';

export type CastMethod = IChingResult['method'];
export type Triple = [number, number, number];

export const HEADS = 3;
export const TAILS = 2;

/** 大衍之數五十，其用四十有九: fifty stalks, one laid aside for good. */
export const STALKS_TOTAL = 50;
export const STALKS_USED = 49;

/** One of the three changes that make a line. */
export interface Change {
  /** Stalks in hand when the change starts: 49, then 44 or 40, and so on. */
  stalks: number;
  /** The two heaps as divided. */
  left: number;
  right: number;
  /** What is left over after counting each heap off in fours (1 to 4). The right heap has already given up one stalk. */
  leftRemainder: number;
  rightRemainder: number;
  /** The hung stalk plus both remainders: 5 or 9 in the first change, 4 or 8 after. */
  setAside: number;
  remaining: number;
}

export interface LineCast {
  value: LineValue;
  trace: Triple;
  /** Present for yarrow casts. */
  changes?: [Change, Change, Change];
}

/**
 * Width of the window the division falls in. A hand splitting a bundle lands near the
 * middle; taking the left heap uniformly from 16 consecutive sizes around the middle makes
 * each remainder on division by four exactly equally likely, which is what yields the
 * classical 1/16, 5/16, 7/16, 3/16. A left heap uniform over every possible size would
 * give slightly different figures (see engine.test.ts).
 */
export const SPLIT_WINDOW = 16;

export const splitRange = (stalks: number): [min: number, max: number] => {
  const min = Math.floor(stalks / 2) - SPLIT_WINDOW / 2 + 1;
  return [min, min + SPLIT_WINDOW - 1];
};

const fours = (n: number): number => ((n - 1) % 4) + 1;

/** One change for a given division, with no chance in it: 分二, 掛一, 揲四, 歸奇. */
export function change(stalks: number, left: number): Change {
  const right = stalks - left;
  const leftRemainder = fours(left);
  const rightRemainder = fours(right - 1);
  const setAside = 1 + leftRemainder + rightRemainder;
  return { stalks, left, right, leftRemainder, rightRemainder, setAside, remaining: stalks - setAside };
}

export function castYarrowChange(stalks: number, rng: Rng): Change {
  const [min] = splitRange(stalks);
  return change(stalks, min + randomInt(rng, SPLIT_WINDOW));
}

export function castYarrowLine(rng: Rng): LineCast {
  const first = castYarrowChange(STALKS_USED, rng);
  const second = castYarrowChange(first.remaining, rng);
  const third = castYarrowChange(second.remaining, rng);
  return {
    value: (third.remaining / 4) as LineValue,
    trace: [first.setAside, second.setAside, third.setAside],
    changes: [first, second, third],
  };
}

export function castCoinLine(rng: Rng): LineCast {
  const coin = () => (flip(rng) ? HEADS : TAILS);
  const trace: Triple = [coin(), coin(), coin()];
  return { value: (trace[0] + trace[1] + trace[2]) as LineValue, trace };
}

/** All six lines, bottom first. The same seed gives the same cast. */
export function castLines(method: CastMethod, rng: Rng): LineCast[] {
  const line = method === 'yarrow' ? castYarrowLine : castCoinLine;
  return Array.from({ length: 6 }, () => line(rng));
}

export function toResult(method: CastMethod, casts: LineCast[]): IChingResult {
  return {
    systemId: 'iching',
    method,
    lines: casts.map((c) => c.value) as IChingResult['lines'],
    trace: casts.map((c) => c.trace),
  };
}
