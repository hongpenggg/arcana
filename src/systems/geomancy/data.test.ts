import { describe, expect, it } from 'vitest';
import { figureById, FIGURES, inverseOf, reverseOf } from './data.js';

/** Rows head to feet, as given in the brief and checked against the listed reference. */
const EXPECTED: Record<string, string> = {
  via: '1111', populus: '2222', conjunctio: '2112', carcer: '1221', tristitia: '2221', laetitia: '1222',
  acquisitio: '2121', amissio: '1212', puella: '1211', puer: '1121', albus: '2212', rubeus: '2122',
  'fortuna-major': '2211', 'fortuna-minor': '1122', 'caput-draconis': '2111', 'cauda-draconis': '1112',
};

describe('geomancy figures', () => {
  it('has the sixteen figures with their dot patterns, all distinct', () => {
    expect(Object.fromEntries(FIGURES.map((g) => [g.id, g.pattern.join('')]))).toEqual(EXPECTED);
    expect(new Set(FIGURES.map((g) => g.pattern.join(''))).size).toBe(16);
  });

  it('computes inverse and reverse relations', () => {
    const get = (id: string) => figureById.get(id)!;
    expect(reverseOf(get('puer')).id).toBe('puella');
    expect(reverseOf(get('albus')).id).toBe('rubeus');
    expect(inverseOf(get('puer')).id).toBe('albus');
    expect(inverseOf(get('via')).id).toBe('populus');
    for (const g of FIGURES) {
      expect(inverseOf(inverseOf(g))).toBe(g);
      expect(reverseOf(reverseOf(g))).toBe(g);
    }
  });

  it('gives each figure its own meaning and reflective question', () => {
    expect(new Set(FIGURES.map((g) => g.meaning)).size).toBe(16);
    expect(new Set(FIGURES.map((g) => g.reflection)).size).toBe(16);
  });
});
