import { describe, expect, it } from 'vitest';
import { getSource } from '../../core/sources.js';
import { adjacentPairs, composePhrase, CURATED_PAIRS, focusIndex, mirroredPairs, polarityBalance, readPair, repeatedThemes } from './combinations.js';
import { CARDS, HISTORY_SOURCE_IDS, insetLabel, germanInsetLabel, getCard } from './data.js';
import { sources } from './sources.js';
import { THEMES } from './types.js';

describe('cards', () => {
  it('has the 36 cards numbered in order with the standard names', () => {
    expect(CARDS.map((c) => c.n)).toEqual(Array.from({ length: 36 }, (_, i) => i + 1));
    expect(CARDS.map((c) => c.name).join(' ')).toBe(
      'Rider Clover Ship House Tree Clouds Snake Coffin Bouquet Scythe Whip Birds Child Fox Bear Stars Stork Dog Tower Garden Mountain Crossroads Mice Heart Ring Book Letter Man Woman Lilies Sun Moon Key Fish Anchor Cross',
    );
  });

  it('uses the 36 distinct cards of a piquet-style pack as insets', () => {
    expect(new Set(CARDS.map(insetLabel)).size).toBe(36);
    expect(insetLabel(getCard(1))).toBe('9 of Hearts');
    expect(insetLabel(getCard(28))).toBe('Ace of Hearts');
    expect(insetLabel(getCard(29))).toBe('Ace of Spades');
    expect(germanInsetLabel(getCard(3))).toBe('Banner of Leaves');
    for (const suit of ['hearts', 'diamonds', 'spades', 'clubs']) {
      expect(CARDS.filter((c) => c.inset.suit === suit)).toHaveLength(9);
    }
  });

  it('writes every card individually', () => {
    for (const field of ['traditional', 'symbolism', 'noun', 'modifier', 'work', 'money'] as const) {
      expect(new Set(CARDS.map((c) => c[field])).size, field).toBe(36);
    }
    for (const c of CARDS) {
      expect(c.keywords.length, c.name).toBeGreaterThanOrEqual(3);
      expect(c.symbols.every((s) => /^[a-z-]+$/.test(s)), c.name).toBe(true);
    }
  });

  it('cites only registered sources', () => {
    for (const id of HISTORY_SOURCE_IDS) expect(getSource(id), id).toBeDefined();
    expect(new Set(sources.map((s) => s.id)).size).toBe(sources.length);
  });
});

describe('combinations', () => {
  it('has at least 120 curated pairs, each pair of cards written once per direction', () => {
    expect(CURATED_PAIRS.length).toBeGreaterThanOrEqual(120);
    const seen = new Set<string>();
    for (const { pair: [a, b], ordered, meaning, theme } of CURATED_PAIRS) {
      expect(a).not.toBe(b);
      for (const n of [a, b]) expect(n >= 1 && n <= 36).toBe(true);
      for (const key of ordered ? [`${a}-${b}`] : [`${a}-${b}`, `${b}-${a}`]) {
        expect(seen.has(key), key).toBe(false);
        seen.add(key);
      }
      expect(meaning.endsWith('.')).toBe(true);
      expect(theme in THEMES).toBe(true);
    }
    expect(new Set(CURATED_PAIRS.map((p) => p.meaning)).size).toBe(CURATED_PAIRS.length);
  });

  it('gives at least every card one curated pair', () => {
    for (const c of CARDS) expect(CURATED_PAIRS.some((p) => p.pair.includes(c.n)), c.name).toBe(true);
  });

  it('respects order where the reading is directional', () => {
    expect(readPair(3, 4).meaning).toContain('brings you home');
    expect(readPair(4, 3).meaning).toContain('Leaving home');
    expect(readPair(25, 24).meaning).toBe(readPair(24, 25).meaning);
    expect(readPair(25, 24)).toMatchObject({ pair: [25, 24], source: 'curated' });
  });

  it('composes the rest transparently, second card describing the first', () => {
    const p = readPair(1, 13);
    expect(p.source).toBe('composed');
    expect(p.meaning).toBe('Small news: Child describes Rider.');
    expect(composePhrase(13, 1)).toBe('Arriving new beginning');
  });

  it('reads line structure', () => {
    expect(adjacentPairs([1, 2, 3]).map((p) => p.pair)).toEqual([[1, 2], [2, 3]]);
    expect(focusIndex(5)).toBe(2);
    expect(focusIndex(4)).toBeNull();
    expect(mirroredPairs([1, 2, 3])).toEqual([]);
    expect(mirroredPairs([1, 2, 3, 4, 5]).map((m) => m.positions)).toEqual([[0, 4], [1, 3]]);
    expect(mirroredPairs([1, 2, 3, 4, 5, 6]).map((m) => m.positions)).toEqual([[0, 5], [1, 4]]);
  });

  it('counts balance and repeated themes', () => {
    expect(polarityBalance([31, 33, 8])).toMatchObject({ favourable: 2, unfavourable: 1, leaning: 'favourable' });
    expect(polarityBalance([8, 3]).leaning).toBe('unfavourable');
    expect(repeatedThemes([1, 27, 4])).toEqual([{ theme: 'news', label: 'news and messages', cards: [1, 27] }]);
  });
});
