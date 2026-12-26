import { cupsCards } from '../cards/cups.js';
import { majorCards } from '../cards/major.js';
import { pentaclesCards } from '../cards/pentacles.js';
import { swordsCards } from '../cards/swords.js';
import { wandsCards } from '../cards/wands.js';
import { ROMAN } from './roman.js';
import type { DeckCard, TarotDeck } from './types.js';

const entries = [...majorCards, ...wandsCards, ...cupsCards, ...swordsCards, ...pentaclesCards];

const byId = new Map<string, DeckCard>(
  entries.map((e) => {
    const [group, n] = e.id.split('-') as [string, string];
    const rank = Number(n);
    const numeral = group === 'major' ? (ROMAN[rank] ?? '0') : rank <= 10 ? (ROMAN[rank] as string) : '';
    const { id, name, keywords, upright, reversed, visual, symbolism, note } = e;
    return [id, { id, title: name, numeral, keywords, upright, reversed, visual, symbolism, note }];
  }),
);

export const rws: TarotDeck = {
  id: 'rws',
  name: 'Rider-Waite-Smith',
  shortName: 'Waite-Smith',
  structure: '22 trumps and four suits of 14: Wands, Cups, Swords and Pentacles. Every numbered card carries a scene.',
  history:
    'Drawn by Pamela Colman Smith to the direction of Arthur Edward Waite and published in London by William Rider and Son in 1909. Both had belonged to the Hermetic Order of the Golden Dawn. Waite’s guide, The Pictorial Key to the Tarot, followed.',
  convention:
    'Numbered cards are read from their pictures as well as suit and number. Strength is 8 and Justice 11, an exchange of the older order. The meanings here are Arcana editorial text in the modern tradition that grew from this deck; Waite’s own short meanings are quoted separately.',
  sourceIds: ['tarot-waite-key', 'tarot-decker-dummett', 'tarot-sola-busca', 'tarot-art'],
  suitNames: { wands: 'Wands', cups: 'Cups', swords: 'Swords', pentacles: 'Pentacles' },
  card: (id) => byId.get(id),
};
