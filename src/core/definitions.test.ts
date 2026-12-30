import { describe, expect, it } from 'vitest';
import { definitions, getDefinition } from './definitions.js';
import { allSources, getSource } from './sources.js';

describe('definitions', () => {
  it('describes all seven systems once', () => {
    expect(definitions.map((d) => d.id)).toEqual([
      'tarot',
      'lenormand',
      'iching',
      'omikuji',
      'kaucim',
      'geomancy',
      'runes',
    ]);
    expect(getDefinition('runes').name).toBe('Runes');
  });

  it('gives every system methods, a classification and resolvable sources', () => {
    for (const d of definitions) {
      expect(d.methods.length, d.id).toBeGreaterThan(0);
      expect(d.classifications.length, d.id).toBeGreaterThan(0);
      expect(d.sourceIds.length, d.id).toBeGreaterThan(0);
      for (const id of d.sourceIds) expect(getSource(id), `${d.id}: ${id}`).toBeDefined();
    }
  });

  it('does not present rune casting as an ancient practice', () => {
    expect(getDefinition('runes').classifications).toEqual(['modern-interpretive-practice']);
  });

  it('keeps source ids unique', () => {
    expect(new Set(allSources.map((s) => s.id)).size).toBe(allSources.length);
  });
});
