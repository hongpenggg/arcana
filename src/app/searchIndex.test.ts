/** The index is hand-written to keep the shell small, so it is checked against the real data. */
import { describe, expect, it } from 'vitest';
import { definitions } from '../core/definitions.js';
import { FIGURES } from '../systems/geomancy/data.js';
import { hexagrams } from '../systems/iching/data.js';
import { CARDS } from '../systems/lenormand/data.js';
import { RUNES } from '../systems/runes/data.js';
import { allCardIds, getCard } from '../systems/tarot/data.js';
import { SEARCH_INDEX } from './searchIndex.js';

/** [address, name] pairs the index holds under one group, in a stable order. */
const indexed = (group: string) => SEARCH_INDEX.filter((i) => i.group === group).map((i) => `${i.to} ${i.label}`).sort();
const expected = (pairs: [string, string][], system: string) =>
  pairs.map(([id, name]) => `/encyclopedia/${system}/${id} ${name}`).sort();

describe('search index matches the system data', () => {
  it('tarot', () => {
    expect(indexed('Tarot card')).toEqual(expected(allCardIds.map((id) => [id, getCard(id)!.name]), 'tarot'));
  });
  it('lenormand', () => {
    expect(indexed('Lenormand card')).toEqual(expected(CARDS.map((c) => [String(c.n), c.name]), 'lenormand'));
  });
  it('I Ching', () => {
    expect(indexed('I Ching')).toEqual(expected(hexagrams.map((h) => [h.id, `Hexagram ${h.number}`]), 'iching'));
  });
  it('geomancy', () => {
    expect(indexed('Geomantic figure')).toEqual(expected(FIGURES.map((f) => [f.id, f.name]), 'geomancy'));
  });
  it('runes', () => {
    const items = SEARCH_INDEX.filter((i) => i.group === 'Rune');
    expect(items.map((i) => i.to).sort()).toEqual(RUNES.map((r) => `/encyclopedia/runes/${r.id}`).sort());
    // Labels are the familiar modern names; the reconstructed form in the data must still find each one.
    for (const r of RUNES) {
      expect(items.find((i) => i.to.endsWith(`/${r.id}`))?.text).toContain(r.name.replace('*', ''));
    }
  });
  it('oracles', () => {
    expect(indexed('Oracle')).toEqual(definitions.map((d) => `/oracles/${d.id} ${d.name}`).sort());
  });
});
