/** The 78 cards with their correspondences, and the light helpers other features use. */
import { cupsCards } from './cards/cups.js';
import { majorCards } from './cards/major.js';
import { pentaclesCards } from './cards/pentacles.js';
import { swordsCards } from './cards/swords.js';
import { wandsCards } from './cards/wands.js';
import { decks } from './decks/index.js';
import type { CardEntry, Suit, TarotCard } from './types.js';
import type { TarotDeckId } from '../../core/types.js';

export const SUITS: Suit[] = ['wands', 'cups', 'swords', 'pentacles'];

const SUIT_ELEMENT = { wands: 'Fire', cups: 'Water', swords: 'Air', pentacles: 'Earth' } as const;

/** Golden Dawn attributions of the trumps, in Rider-Waite-Smith numbering. */
const TRUMP_ASTROLOGY: [string, TarotCard['element']?][] = [
  ['Air', 'Air'], ['Mercury'], ['the Moon'], ['Venus'], ['Aries', 'Fire'], ['Taurus', 'Earth'],
  ['Gemini', 'Air'], ['Cancer', 'Water'], ['Leo', 'Fire'], ['Virgo', 'Earth'], ['Jupiter'],
  ['Libra', 'Air'], ['Water', 'Water'], ['Scorpio', 'Water'], ['Sagittarius', 'Fire'],
  ['Capricorn', 'Earth'], ['Mars'], ['Aquarius', 'Air'], ['Pisces', 'Water'], ['the Sun'],
  ['Fire', 'Fire'], ['Saturn'],
];

/** Golden Dawn decans for the numbered cards 2 to 10. */
const DECANS: Record<Suit, string[]> = {
  wands: ['Mars in Aries', 'Sun in Aries', 'Venus in Aries', 'Saturn in Leo', 'Jupiter in Leo', 'Mars in Leo', 'Mercury in Sagittarius', 'Moon in Sagittarius', 'Saturn in Sagittarius'],
  cups: ['Venus in Cancer', 'Mercury in Cancer', 'Moon in Cancer', 'Mars in Scorpio', 'Sun in Scorpio', 'Venus in Scorpio', 'Saturn in Pisces', 'Jupiter in Pisces', 'Mars in Pisces'],
  swords: ['Moon in Libra', 'Saturn in Libra', 'Jupiter in Libra', 'Venus in Aquarius', 'Mercury in Aquarius', 'Moon in Aquarius', 'Jupiter in Gemini', 'Mars in Gemini', 'Sun in Gemini'],
  pentacles: ['Jupiter in Capricorn', 'Mars in Capricorn', 'Sun in Capricorn', 'Mercury in Taurus', 'Moon in Taurus', 'Saturn in Taurus', 'Sun in Virgo', 'Venus in Virgo', 'Mercury in Virgo'],
};

const NUMBER_SENSE = [
  'One: the seed of the suit', 'Two: a pairing or a balance', 'Three: first results',
  'Four: a settled base', 'Five: disturbance', 'Six: exchange and ease', 'Seven: a test',
  'Eight: ordered movement', 'Nine: nearly complete', 'Ten: the full measure and its excess',
  'Page: the learner', 'Knight: the suit in motion', 'Queen: the suit held inwardly', 'King: the suit directed outwardly',
];

function astrologyFor(suit: Suit, rank: number): string {
  const element = SUIT_ELEMENT[suit];
  if (rank === 1) return `Root of the powers of ${element}`;
  if (rank <= 10) return DECANS[suit][rank - 2] as string;
  if (rank === 11) return `Earth of ${element} (the Golden Dawn calls this rank Princess)`;
  if (rank === 13) return `Water of ${element}`;
  return `Golden Dawn court titles do not match this deck's Knight and King one to one, so none is given`;
}

function major(entry: CardEntry): TarotCard {
  const rank = Number(entry.id.slice('major-'.length));
  const [astrology, element] = TRUMP_ASTROLOGY[rank] as [string, TarotCard['element']?];
  return {
    ...entry,
    arcana: 'major',
    rank,
    astrology,
    ...(element ? { element } : {}),
    numerology: rank === 0 ? 'Zero: unnumbered in Waite’s account' : `Trump ${rank} of 21`,
  };
}

function minor(entry: CardEntry): TarotCard {
  const [suit, n] = entry.id.split('-') as [Suit, string];
  const rank = Number(n);
  return {
    ...entry,
    arcana: 'minor',
    suit,
    rank,
    element: SUIT_ELEMENT[suit],
    numerology: `${NUMBER_SENSE[rank - 1]} (a modern number reading)`,
    astrology: astrologyFor(suit, rank),
  };
}

export const cards: TarotCard[] = [
  ...majorCards.map(major),
  ...[...wandsCards, ...cupsCards, ...swordsCards, ...pentaclesCards].map(minor),
];

export const allCardIds: string[] = cards.map((c) => c.id);

const byId = new Map(cards.map((c) => [c.id, c]));

export function getCard(id: string): TarotCard | undefined {
  return byId.get(id);
}

export function isCardId(id: unknown): id is string {
  return typeof id === 'string' && byId.has(id);
}

export interface CardMeaning {
  title: string;
  keywords: string[];
  text: string;
}

export function getMeaning(deckId: TarotDeckId, id: string, reversed: boolean): CardMeaning | undefined {
  const card = decks[deckId]?.card(id);
  if (!card) return undefined;
  return {
    title: card.title,
    keywords: reversed ? card.keywords.reversed : card.keywords.upright,
    text: reversed ? card.reversed : card.upright,
  };
}
