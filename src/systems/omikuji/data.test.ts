import { describe, expect, it } from 'vitest';
import { arcanaModern, CATEGORIES, collections, distribution } from './data.js';
import { sources } from './sources.js';

const slips = arcanaModern.slips;

describe('omikuji collection', () => {
  it('has slips numbered 1 to 50', () => {
    expect(slips.map((s) => s.number)).toEqual(Array.from({ length: 50 }, (_, i) => i + 1));
  });

  it('uses the documented distribution of ranks', () => {
    expect(distribution(arcanaModern).map((d) => [d.rank.kanji, d.count])).toEqual([
      ['大吉', 8],
      ['吉', 9],
      ['中吉', 9],
      ['小吉', 9],
      ['末吉', 7],
      ['凶', 6],
      ['大凶', 2],
    ]);
  });

  it('gives every slip a verse of 2 to 4 lines and every category its own text', () => {
    for (const slip of slips) {
      expect(slip.verse.length, `slip ${slip.number}`).toBeGreaterThanOrEqual(2);
      expect(slip.verse.length, `slip ${slip.number}`).toBeLessThanOrEqual(4);
      for (const c of CATEGORIES) expect(slip.advice[c.id].trim().length).toBeGreaterThan(8);
    }
  });

  it('never repeats a text', () => {
    const all = slips.flatMap((s) => [s.verse.join(' '), s.overall, s.prompt, ...Object.values(s.advice)]);
    expect(new Set(all).size).toBe(all.length);
  });

  it('keeps verses in English, without pretending to be Japanese poems', () => {
    for (const s of slips) expect(s.verse.join(' ')).not.toMatch(/[\u3040-\u30ff\u4e00-\u9fff]/);
  });

  it('is labelled as a modern collection and attributes nothing to a shrine or temple', () => {
    expect(arcanaModern.provenance).toMatch(/not from any shrine or temple/);
    for (const c of collections) {
      const record = sources.find((s) => s.id === c.sourceId);
      expect(record?.type).toBe('editorial');
      expect(record?.author).toBe('Arcana editorial');
      for (const s of c.slips) expect(s.sourceId).toBe(c.sourceId);
    }
  });
});
