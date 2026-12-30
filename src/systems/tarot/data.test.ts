import { describe, expect, it } from 'vitest';
import { allCardIds, cards, getCard, getMeaning, SUITS } from './data.js';
import { deckIds, decks } from './decks/index.js';
import { waiteQuotes } from './waite.js';

const allDeckCards = deckIds.flatMap((d) => allCardIds.map((id) => ({ d, card: decks[d].card(id)! })));

describe('the pack', () => {
  it('has 22 trumps and four suits of 14 with the documented ids', () => {
    expect(allCardIds).toHaveLength(78);
    expect(new Set(allCardIds).size).toBe(78);
    expect(cards.filter((c) => c.arcana === 'major').map((c) => c.id)).toEqual(Array.from({ length: 22 }, (_, i) => `major-${i}`));
    for (const suit of SUITS) {
      expect(cards.filter((c) => c.suit === suit).map((c) => c.id)).toEqual(Array.from({ length: 14 }, (_, i) => `${suit}-${i + 1}`));
    }
  });

  it('every deck has all 78 cards, filled in', () => {
    for (const { d, card } of allDeckCards) {
      expect(card, d).toBeDefined();
      expect(card.title.length, `${d} ${card.id}`).toBeGreaterThan(2);
      for (const text of [card.upright, card.reversed, card.visual, card.symbolism, card.note]) {
        expect(text.length, `${d} ${card.id}`).toBeGreaterThan(5);
      }
    }
  });

  it('no two cards in any deck share a meaning text', () => {
    const texts = allDeckCards.flatMap(({ card }) => [card.upright, card.reversed]);
    expect(new Set(texts).size).toBe(texts.length);
    expect(texts).toHaveLength(78 * 2 * 2);
  });

  it('all keyword sets differ', () => {
    const sets = allDeckCards.flatMap(({ card }) =>
      [card.keywords.upright, card.keywords.reversed].map((k) => [...k].sort().join('|').toLowerCase()),
    );
    expect(sets.filter((s, i) => sets.indexOf(s) !== i)).toEqual([]);
  });

  it('related ids exist and never point at the card itself', () => {
    for (const c of cards) {
      expect(c.related.length, c.id).toBeGreaterThan(0);
      for (const r of c.related) {
        expect(getCard(r), `${c.id} -> ${r}`).toBeDefined();
        expect(r).not.toBe(c.id);
      }
    }
  });

  it('atlas slugs are plain slugs and only trumps carry a Fool’s Journey note', () => {
    for (const c of cards) {
      expect(c.atlas.length).toBeGreaterThan(0);
      for (const slug of c.atlas) expect(slug).toMatch(/^[a-z]+(-[a-z]+)*$/);
      expect(Boolean(c.journey)).toBe(c.arcana === 'major');
    }
  });

  it('quotes Waite for all 78, separately from the editorial text', () => {
    expect(Object.keys(waiteQuotes).sort()).toEqual([...allCardIds].sort());
    expect(allCardIds.filter((id) => !waiteQuotes[id]!.reversed)).toEqual(['cups-2']);
    expect(waiteQuotes['major-0']!.upright).toBe('Folly, mania, extravagance, intoxication, delirium, frenzy, bewrayment.');
    for (const c of cards) expect(c.upright).not.toBe(waiteQuotes[c.id]!.upright);
  });

  it('numbers Strength and Justice differently in the two decks', () => {
    expect([decks.rws.card('major-8')!.numeral, decks.rws.card('major-11')!.numeral]).toEqual(['VIII', 'XI']);
    expect([decks.marseille.card('major-8')!.numeral, decks.marseille.card('major-11')!.numeral]).toEqual(['XI', 'VIII']);
    expect(decks.marseille.card('major-0')!.numeral).toBe('');
  });

  it('getMeaning follows the deck and the orientation', () => {
    expect(getMeaning('rws', 'cups-5', false)!.text).toBe(getCard('cups-5')!.upright);
    expect(getMeaning('rws', 'cups-5', true)!.text).toBe(getCard('cups-5')!.reversed);
    expect(getMeaning('marseille', 'cups-5', false)!.title).toBe('Cinq de Coupes');
    expect(getMeaning('rws', 'nope', false)).toBeUndefined();
  });
});
