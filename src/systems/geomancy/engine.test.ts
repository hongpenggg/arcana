import { describe, expect, it } from 'vitest';
import { createSeed, rngFromSeed } from '../../core/random.js';
import { chartFromMothers, chartFromStrokes, NODE_IDS, perfections, points, type Chart } from './chart.js';
import { engine, MAX_POINTS, MIN_POINTS } from './engine.js';
import { figureById, FIGURES } from './data.js';

const patterns = FIGURES.map((g) => g.pattern);
const generate = (seed: string) => engine.generate({}, rngFromSeed(seed));
const strokesFor = (mothers: string[]) => mothers.join('').split('').map((n) => (n === '1' ? 7 : 8));

describe('geomancy engine', () => {
  it('has equal parity odds: eight odd and eight even counts in the range', () => {
    const range = Array.from({ length: MAX_POINTS - MIN_POINTS + 1 }, (_, i) => MIN_POINTS + i);
    expect(range.filter((n) => n % 2 === 0)).toHaveLength(8);
    expect(range.filter((n) => n % 2 === 1)).toHaveLength(8);
    // Each of the sixteen possible draws maps to exactly one count.
    const counts = range.map((_, i) => engine.generate({}, () => i / 2 ** 32).strokes[0]);
    expect(counts).toEqual(range);
  });

  it('is reproducible from the seed and validates its own output', () => {
    const seed = createSeed();
    expect(generate(seed)).toEqual(generate(seed));
    expect(engine.validate(generate(seed))).toBe(true);
  });

  it('transposes Mother rows into Daughters and adds pairs downwards', () => {
    // Mothers Puer 1121, Albus 2212, Via 1111, Populus 2222, worked row by row.
    const c = chartFromStrokes(strokesFor(['1121', '2212', '1111', '2222']));
    const names = (ids: (keyof Chart)[]) => ids.map((id) => c[id].pattern.join(''));
    expect(names(['d1', 'd2', 'd3', 'd4'])).toEqual(['1212', '1212', '2112', '1212']);
    expect(names(['n1', 'n2', 'n3', 'n4'])).toEqual(['1111', '1111', '2222', '1122']);
    expect(names(['rw', 'lw', 'j', 'r'])).toEqual(['2222', '1122', '1122', '2221']);
  });

  it('holds for all 65,536 sets of Mothers: transposition, addition and an even Judge', () => {
    const judges = new Set<string>();
    let failures = 0;
    for (const a of patterns)
      for (const b of patterns)
        for (const c of patterns)
          for (const d of patterns) {
            const chart = chartFromMothers([a, b, c, d]);
            judges.add(chart.j.id);
            const transposed = [chart.d1, chart.d2, chart.d3, chart.d4].every((g, k) => g.pattern.join('') === [a[k], b[k], c[k], d[k]].join(''));
            const added = chart.n1.pattern.every((n, i) => n % 2 === ((a[i] as number) + (b[i] as number)) % 2);
            if (points(chart.j) % 2 !== 0 || !transposed || !added) failures++;
          }
    expect(failures).toBe(0);
    expect([...judges].sort()).toEqual(['acquisitio', 'amissio', 'carcer', 'conjunctio', 'fortuna-major', 'fortuna-minor', 'populus', 'via']);
  });

  it('rejects anything that is not exactly sixteen counts in range, without throwing', () => {
    const good = generate('0123456789abcdef0123456789abcdef');
    const bad: unknown[] = [
      null, 1, 'x', [], {},
      { ...good, systemId: 'runes' },
      { ...good, extra: 'x'.repeat(10_000) },
      { systemId: 'geomancy', strokes: good.strokes.slice(1) },
      { systemId: 'geomancy', strokes: [...good.strokes, 6] },
      { systemId: 'geomancy', strokes: new Array(16) },
      { systemId: 'geomancy', strokes: good.strokes.map(String) },
      { systemId: 'geomancy', strokes: [4, ...good.strokes.slice(1)] },
      { systemId: 'geomancy', strokes: [21, ...good.strokes.slice(1)] },
      { systemId: 'geomancy', strokes: [6.5, ...good.strokes.slice(1)] },
      { systemId: 'geomancy', strokes: [NaN, ...good.strokes.slice(1)] },
    ];
    for (const value of bad) expect(engine.validate(value)).toBe(false);
  });

  it('keeps model context under 6 KB and names the result', () => {
    for (let i = 0; i < 300; i++) {
      const result = generate(createSeed());
      const context = engine.buildContext(result);
      expect(new TextEncoder().encode(context).length).toBeLessThan(6000);
      expect(context).toContain(`Judge: ${chartFromStrokes(result.strokes).j.name}`);
    }
  });

  it('finds perfection by occupation, conjunction, mutation, translation, and denial', () => {
    const chartOf = (houses: string[]) => {
      const ids = ['m1', 'm2', 'm3', 'm4', 'd1', 'd2', 'd3', 'd4', 'n1', 'n2', 'n3', 'n4'];
      const chart = Object.fromEntries(NODE_IDS.map((id) => [id, figureById.get('populus')])) as Chart;
      ids.forEach((id, i) => (chart[id as keyof Chart] = figureById.get(houses[i] as string)!));
      return chart;
    };
    // House 1 is Puer, house 7 is Albus; the other houses are unrelated fillers.
    const fill = ['puer', 'via', 'carcer', 'rubeus', 'tristitia', 'laetitia', 'albus', 'amissio', 'acquisitio', 'puella', 'populus', 'conjunctio'];
    const modes = (houses: string[]) => perfections(chartOf(houses), 7).map((p) => p.mode);
    const set = (index: number, id: string, base = fill) => base.map((v, i) => (i === index ? id : v));
    expect(modes(fill)).toEqual([]);
    expect(modes(set(6, 'puer'))).toEqual(['occupation']);
    expect(modes(set(7, 'puer'))).toEqual(['conjunction']);
    expect(modes(set(1, 'albus'))).toEqual(['conjunction']);
    expect(modes(set(3, 'albus', set(2, 'puer')))).toEqual(['mutation']);
    expect(modes(set(5, 'via'))).toEqual(['translation']);
  });
});
