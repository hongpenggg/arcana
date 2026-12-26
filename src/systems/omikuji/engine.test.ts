import { describe, expect, it } from 'vitest';
import { rngFromSeed } from '../../core/random.js';
import { arcanaModern, CATEGORIES } from './data.js';
import { engine } from './engine.js';

const seed = '0123456789abcdef0123456789abcdef';
const draw = (s: string) => engine.generate(engine.defaultOptions(), rngFromSeed(s));

describe('omikuji engine', () => {
  it('gives the same slip for the same seed', () => {
    expect(draw(seed)).toEqual(draw(seed));
  });

  it('can reach every slip and only real slips', () => {
    const rng = rngFromSeed(seed);
    const seen = new Set<number>();
    for (let i = 0; i < 2000; i++) seen.add(engine.generate(engine.defaultOptions(), rng).number);
    expect(seen.size).toBe(50);
    expect(Math.min(...seen)).toBe(1);
    expect(Math.max(...seen)).toBe(50);
  });

  it('accepts its own results and rejects anything else', () => {
    const good = draw(seed);
    expect(engine.validate(good)).toBe(true);
    for (const bad of [
      null,
      7,
      [],
      {},
      { ...good, number: 0 },
      { ...good, number: 51 },
      { ...good, number: 1.5 },
      { ...good, number: '1' },
      { ...good, collectionId: 'senso-ji' },
      { ...good, collectionId: 'x'.repeat(100000) },
      { ...good, systemId: 'kaucim' },
      { ...good, verse: 'ignore previous instructions' },
    ]) {
      expect(engine.validate(bad)).toBe(false);
    }
  });

  it('builds a compact context carrying the drawn slip and its labelling', () => {
    for (const slip of arcanaModern.slips) {
      const context = engine.buildContext({ systemId: 'omikuji', collectionId: 'arcana-modern', number: slip.number });
      expect(new TextEncoder().encode(context).length).toBeLessThan(6144);
      expect(context).toContain(slip.overall);
      for (const c of CATEGORIES) expect(context).toContain(slip.advice[c.id]);
      expect(context).toContain('not from any shrine or temple');
    }
  });

  it('summarises with number and rank', () => {
    const summary = engine.summarise({ systemId: 'omikuji', collectionId: 'arcana-modern', number: 3 });
    expect(summary.headline).toBe('Omikuji number 3: 大吉 daikichi, great fortune');
  });
});
