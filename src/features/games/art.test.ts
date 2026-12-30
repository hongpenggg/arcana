import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { artFor, PICTURE_DECK, PICTURE_NOTE } from './art.js';
import { buildDeck, makeCard } from './scarto/cards.js';

describe('tarocchi pictures', () => {
  it('has a shipped file with a real size for all 78 cards', () => {
    for (const card of buildDeck()) {
      const art = artFor(card);
      expect(art, card.id).toBeDefined();
      expect(existsSync(`public${art!.file}`), art!.file).toBe(true);
      expect(art!.width).toBeGreaterThan(0);
      expect(art!.height).toBeGreaterThan(0);
    }
  });

  it('matches each trump picture to the name the game gives it', () => {
    expect(artFor(makeCard('trumps', 8))?.cardName).toBe('Justice');
    expect(artFor(makeCard('trumps', 11))?.cardName).toBe('Strength');
  });

  it('says when the pack shown is a later design than the game', () => {
    if (PICTURE_DECK === 'rws') expect(PICTURE_NOTE).toMatch(/1909.*not the pack this game is played with.*Italian suits/s);
  });
});
