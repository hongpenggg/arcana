import { describe, expect, it } from 'vitest';
import { createSeed, rngFromSeed } from '../../core/random.js';
import type { IChingResult, LineValue } from '../../core/types.js';
import { castCoinLine, castLines, change, splitRange, SPLIT_WINDOW, STALKS_USED, toResult } from './cast.js';
import { hexagram, hexagrams } from './data.js';
import { engine } from './context.js';
import { engine as browserEngine } from './engine.js';
import { readCast, zhuXiEmphasis } from './reading.js';
import { changingPositions, isChanging, patternOf, relatingPatternOf } from './relations.js';

/** An rng that returns the given values in turn. */
const script = (values: number[]) => {
  let i = 0;
  return () => values[i++ % values.length]!;
};

/** A result with the given line values and a matching coin trace. */
function coins(lines: number[]): IChingResult {
  const trace = lines.map((v) => ({ 6: [2, 2, 2], 7: [3, 2, 2], 8: [3, 3, 2], 9: [3, 3, 3] })[v]!);
  return { systemId: 'iching', method: 'coins', lines, trace } as unknown as IChingResult;
}

/** Exact distribution of a yarrow line when the left heap is uniform over range(stalks). */
function distribution(range: (stalks: number) => [number, number]) {
  const out = new Map<number, number>();
  const walk = (stalks: number, depth: number, p: number) => {
    if (depth === 3) {
      out.set(stalks / 4, (out.get(stalks / 4) ?? 0) + p);
      return;
    }
    const [min, max] = range(stalks);
    for (let left = min; left <= max; left++) walk(change(stalks, left).remaining, depth + 1, p / (max - min + 1));
  };
  walk(STALKS_USED, 0, 1);
  return out;
}

describe('three coins', () => {
  it('adds heads as 3 and tails as 2', () => {
    expect(castCoinLine(script([0.1, 0.1, 0.1]))).toEqual({ value: 9, trace: [3, 3, 3] });
    expect(castCoinLine(script([0.9, 0.9, 0.9]))).toEqual({ value: 6, trace: [2, 2, 2] });
    expect(castCoinLine(script([0.1, 0.9, 0.9])).value).toBe(7);
    expect(castCoinLine(script([0.1, 0.1, 0.9])).value).toBe(8);
  });

  it('gives 1/8, 3/8, 3/8, 1/8 over all eight tosses', () => {
    const seen = new Map<number, number>();
    for (let mask = 0; mask < 8; mask++) {
      const { value } = castCoinLine(script([0, 1, 2].map((i) => (mask & (1 << i) ? 0.9 : 0.1))));
      seen.set(value, (seen.get(value) ?? 0) + 1);
    }
    expect([6, 7, 8, 9].map((v) => seen.get(v))).toEqual([1, 3, 3, 1]);
  });

  it('casts six lines bottom first', () => {
    // First three draws are heads, the rest tails: the bottom line is the 9.
    const casts = castLines('coins', script([0.1, 0.1, 0.1, ...Array<number>(15).fill(0.9)]));
    expect(casts.map((c) => c.value)).toEqual([9, 6, 6, 6, 6, 6]);
  });
});

describe('yarrow stalks', () => {
  it('sets aside 5 or 9 at the first change and 4 or 8 after, whatever the division', () => {
    for (const stalks of [49, 44, 40, 36, 32]) {
      for (let left = 1; left <= stalks - 2; left++) {
        const c = change(stalks, left);
        expect(c.left + c.right).toBe(stalks);
        expect((c.left - c.leftRemainder) % 4).toBe(0);
        expect((c.right - 1 - c.rightRemainder) % 4).toBe(0);
        expect(stalks === 49 ? [5, 9] : [4, 8]).toContain(c.setAside);
        expect(c.remaining % 4).toBe(0);
      }
    }
  });

  it('works through a line by hand', () => {
    // 49 split 20 | 29: hang 1, remainders 4 and 4, 9 aside, 40 left. 40 split 17 | 23: 1 + 1 + 2 = 4, 36 left.
    expect(change(49, 20)).toMatchObject({ leftRemainder: 4, rightRemainder: 4, setAside: 9, remaining: 40 });
    expect(change(40, 17)).toMatchObject({ leftRemainder: 1, rightRemainder: 2, setAside: 4, remaining: 36 });
  });

  it('has exactly the classical probabilities 1/16, 5/16, 7/16, 3/16 for 6, 7, 8, 9', () => {
    for (const stalks of [49, 44, 40, 36, 32]) {
      const [min, max] = splitRange(stalks);
      expect(max - min + 1).toBe(SPLIT_WINDOW);
      expect(min).toBeGreaterThan(0);
      expect(max).toBeLessThan(stalks - 1);
    }
    const d = distribution(splitRange);
    expect([6, 7, 8, 9].map((v) => Math.round(d.get(v)! * 16 * 1e9) / 1e9)).toEqual([1, 5, 7, 3]);
  });

  it('would differ slightly if every possible division were equally likely', () => {
    // Left heap anywhere from 1 to stalks - 2, so that the right heap can give up one and still be counted.
    const d = distribution((n) => [1, n - 2]);
    const sixteenths = [6, 7, 8, 9].map((v) => Number((d.get(v)! * 16).toFixed(3)));
    expect(sixteenths).toMatchInlineSnapshot(`
      [
        0.828,
        4.62,
        7.174,
        3.379,
      ]
    `);
    expect(sixteenths).not.toEqual([1, 5, 7, 3]);
  });

  it('records the three remainders and leaves four times the line value', () => {
    const rng = rngFromSeed('0123456789abcdef0123456789abcdef');
    for (const cast of castLines('yarrow', rng)) {
      const [a, b, c] = cast.changes!;
      expect([a.stalks, b.stalks, c.stalks]).toEqual([49, a.remaining, b.remaining]);
      expect(cast.trace).toEqual([a.setAside, b.setAside, c.setAside]);
      expect(c.remaining).toBe(cast.value * 4);
    }
  });
});

describe('changing lines and the relating hexagram', () => {
  it('treats only 6 and 9 as changing, and flips them', () => {
    expect([6, 7, 8, 9].map((v) => isChanging(v as LineValue))).toEqual([true, false, false, true]);
    expect(patternOf([6, 7, 8, 9, 7, 8])).toBe('010110');
    expect(relatingPatternOf([6, 7, 8, 9, 7, 8])).toBe('110010');
    expect(changingPositions([6, 7, 8, 9, 7, 8])).toEqual([1, 4]);
  });

  it('finds known casts', () => {
    // Only the bottom line of 乾 changes: 姤 (44).
    expect(readCast(coins([9, 7, 7, 7, 7, 7])).relating?.number).toBe(44);
    // Only the top line changes: 夬 (43).
    expect(readCast(coins([7, 7, 7, 7, 7, 9])).relating?.number).toBe(43);
    expect(readCast(coins([9, 9, 9, 9, 9, 9])).relating?.number).toBe(2);
    expect(readCast(coins([7, 8, 7, 8, 7, 8])).relating).toBeUndefined();
  });

  it('covers every primary and relating hexagram', () => {
    for (const a of hexagrams) {
      for (const b of hexagrams) {
        const lines = [...a.lines].map((c, i) => (c === '1' ? (b.lines[i] === '1' ? 7 : 9) : b.lines[i] === '0' ? 8 : 6));
        const cast = readCast(coins(lines));
        expect([cast.primary.number, (cast.relating ?? cast.primary).number]).toEqual([a.number, b.number]);
      }
    }
  });
});

describe('Zhu Xi’s emphasis', () => {
  const chief = (lines: number[]) => zhuXiEmphasis(coins(lines)).passages;

  it('reads the judgment when nothing changes, the line when one does', () => {
    expect(chief([7, 7, 7, 7, 7, 7])).toEqual([{ hexagram: 1, part: 'judgment', chief: true }]);
    expect(chief([7, 9, 7, 7, 7, 7])).toEqual([{ hexagram: 1, part: 2, chief: true }]);
  });

  it('gives the upper of two lines more weight', () => {
    expect(chief([9, 7, 9, 7, 7, 7])).toEqual([
      { hexagram: 1, part: 1, chief: false },
      { hexagram: 1, part: 3, chief: true },
    ]);
  });

  it('splits three changes by whether the first line moves', () => {
    expect(chief([9, 9, 9, 7, 7, 7]).map((p) => p.chief)).toEqual([true, false]);
    expect(chief([7, 7, 7, 9, 9, 9]).map((p) => p.chief)).toEqual([false, true]);
  });

  it('turns to the unmoved lines of the second hexagram for four or five changes', () => {
    expect(chief([9, 9, 7, 9, 7, 9])).toEqual([
      { hexagram: 8, part: 3, chief: true },
      { hexagram: 8, part: 5, chief: false },
    ].map((p) => ({ ...p, hexagram: readCast(coins([9, 9, 7, 9, 7, 9])).relating!.number })));
    expect(chief([9, 9, 9, 9, 7, 9])).toEqual([
      { hexagram: readCast(coins([9, 9, 9, 9, 7, 9])).relating!.number, part: 5, chief: true },
    ]);
  });

  it('uses 用九 and 用六, or the second judgment, when all six change', () => {
    expect(chief([9, 9, 9, 9, 9, 9])).toEqual([{ hexagram: 1, part: 'extra', chief: true }]);
    expect(chief([6, 6, 6, 6, 6, 6])).toEqual([{ hexagram: 2, part: 'extra', chief: true }]);
    expect(chief([9, 6, 9, 6, 9, 6])).toEqual([{ hexagram: 64, part: 'judgment', chief: true }]);
  });
});

describe('engine', () => {
  it('gives the same cast for the same seed and method', () => {
    const seed = createSeed();
    for (const method of ['coins', 'yarrow'] as const) {
      const a = engine.generate({ method }, rngFromSeed(seed));
      expect(engine.generate({ method }, rngFromSeed(seed))).toEqual(a);
      expect(engine.validate(a)).toBe(true);
      expect(a).toEqual(toResult(method, castLines(method, rngFromSeed(seed))));
    }
  });

  it('rejects anything that does not add up', () => {
    const good = coins([7, 8, 9, 6, 7, 8]);
    expect(engine.validate(good)).toBe(true);
    const yarrow = engine.generate({ method: 'yarrow' }, rngFromSeed('f'.repeat(32)));
    const bad: unknown[] = [
      null,
      7,
      [],
      'iching',
      {},
      { ...good, systemId: 'runes' },
      { ...good, method: 'dice' },
      { ...good, extra: 'x'.repeat(100000) },
      { ...good, lines: [...good.lines, 7] },
      { ...good, lines: good.lines.slice(1) },
      { ...good, lines: [9, ...good.lines.slice(1)] },
      { ...good, lines: ['7', ...good.lines.slice(1)] },
      { ...good, lines: new Array(6) },
      { ...good, trace: new Array(6) },
      { ...good, trace: good.trace.slice(1) },
      { ...good, trace: [[3, 2, 2, 0], ...good.trace.slice(1)] },
      { ...good, trace: [[4, 2, 1], ...good.trace.slice(1)] },
      { ...good, method: 'yarrow' },
      { ...yarrow, method: 'coins' },
      { ...yarrow, lines: yarrow.lines.map((v) => (v === 8 ? 7 : 8)) },
      new Proxy({}, { ownKeys: () => { throw new Error('boom'); } }),
    ];
    for (const value of bad) expect(engine.validate(value)).toBe(false);
  });

  it('summarises with both hexagrams', () => {
    const s = engine.summarise(coins([9, 8, 8, 8, 8, 8]));
    expect(s.headline).toBe('Hexagram 24, Return, changing to 2, The Receptive');
    expect(s.items[1]).toEqual({ label: 'Changing lines', value: '初九' });
    expect(s.searchText).toContain('復');
    expect(s.searchText).toContain('复');
  });

  it('gives the model the actual cast and its texts', () => {
    const c = engine.buildContext(coins([9, 8, 8, 8, 8, 8]));
    expect(c).toContain('復');
    expect(c).toContain(hexagram(2).english);
    expect(c).toContain('不遠復');
    expect(c).toContain('Zhu Xi');
    expect(c).not.toContain('迷復');
  });

  it('leaves the source text to the server engine', () => {
    const c = browserEngine.buildContext(coins([9, 8, 8, 8, 8, 8]));
    expect(c).toContain(hexagram(2).english);
    expect(c).toContain('Zhu Xi');
    expect(c).not.toContain('原文');
    expect(c).not.toContain('不遠復');
  });

  it('keeps the context under 6 KB for every hexagram, however many lines move', () => {
    const bytes = (s: string) => new TextEncoder().encode(s).length;
    let worst = 0;
    for (const h of hexagrams) {
      for (let mask = 0; mask < 64; mask++) {
        const lines = [...h.lines].map((c, i) => (mask & (1 << i) ? (c === '1' ? 9 : 6) : c === '1' ? 7 : 8));
        worst = Math.max(worst, bytes(engine.buildContext(coins(lines))));
      }
    }
    expect(worst).toBeLessThan(6_144);
  });
});
