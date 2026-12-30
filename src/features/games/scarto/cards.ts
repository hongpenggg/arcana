/**
 * The 78-card tarot pack as Scarto uses it. Ids follow the app's tarot ids
 * ('cups-11', 'major-20'); the Fool is 'major-0'.
 */
export type Suit = 'swords' | 'batons' | 'cups' | 'coins' | 'trumps' | 'fool';

export interface Card {
  id: string;
  suit: Suit;
  /** Suit cards 1-14 (11 jack, 12 cavalier, 13 queen, 14 king); trumps 1-21; the Fool 0. */
  rank: number;
}

export const PLAIN_SUITS = ['swords', 'batons', 'cups', 'coins'] as const;

export const SUIT_NAMES: Record<Suit, string> = {
  swords: 'Swords',
  batons: 'Batons',
  cups: 'Cups',
  coins: 'Coins',
  trumps: 'Trumps',
  fool: 'The Fool',
};

/** The app's tarot ids call batons "wands" and coins "pentacles". */
const ID_PREFIX = { swords: 'swords', batons: 'wands', cups: 'cups', coins: 'pentacles' } as const;

export function makeCard(suit: Suit, rank: number): Card {
  if (suit === 'fool') return { id: 'major-0', suit, rank: 0 };
  if (suit === 'trumps') return { id: `major-${rank}`, suit, rank };
  return { id: `${ID_PREFIX[suit]}-${rank}`, suit, rank };
}

export function buildDeck(): Card[] {
  const deck: Card[] = [];
  for (const suit of PLAIN_SUITS) for (let r = 1; r <= 14; r++) deck.push(makeCard(suit, r));
  for (let r = 1; r <= 21; r++) deck.push(makeCard('trumps', r));
  deck.push(makeCard('fool', 0));
  return deck;
}

/** Round suits (cups and coins) rank their pip cards backwards: ace high, ten low. */
export const isRoundSuit = (suit: Suit): boolean => suit === 'cups' || suit === 'coins';

/** Higher beats lower within one suit. Trump 20 beats trump 21. */
export function strength(card: Card): number {
  if (card.suit === 'fool') return 0;
  if (card.suit === 'trumps') return card.rank === 20 ? 22 : card.rank;
  if (card.rank > 10) return card.rank;
  return isRoundSuit(card.suit) ? 11 - card.rank : card.rank;
}

/** Card points: 5 for kings and trumps 1 and 20; 4 queens and the Fool; 3 cavaliers; 2 jacks; 1 the rest. */
export function points(card: Card): number {
  if (card.suit === 'fool') return 4;
  if (card.suit === 'trumps') return card.rank === 1 || card.rank === 20 ? 5 : 1;
  if (card.rank === 14) return 5;
  if (card.rank === 13) return 4;
  if (card.rank === 12) return 3;
  return card.rank === 11 ? 2 : 1;
}

const COURTS: Record<number, string> = { 11: 'Jack', 12: 'Cavalier', 13: 'Queen', 14: 'King' };
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];
const TRUMP_NAMES = [
  '', 'the Magician', 'the Popess', 'the Empress', 'the Emperor', 'the Pope', 'the Lovers', 'the Chariot',
  'Justice', 'the Hermit', 'the Wheel', 'Strength', 'the Hanged Man', 'Death', 'Temperance', 'the Devil',
  'the Tower', 'the Star', 'the Moon', 'the Sun', 'the Angel', 'the World',
];

export function cardName(card: Card): string {
  if (card.suit === 'fool') return 'The Fool';
  if (card.suit === 'trumps') return `Trump ${card.rank}, ${TRUMP_NAMES[card.rank]}`;
  const rank = COURTS[card.rank] ?? (card.rank === 1 ? 'Ace' : String(card.rank));
  return `${rank} of ${SUIT_NAMES[card.suit]}`;
}

export const roman = (n: number): string => ROMAN[n] ?? String(n);

/** Hand order: trumps, then each suit, strongest first, the Fool last. */
export function sortHand(cards: readonly Card[]): Card[] {
  const order: Suit[] = ['trumps', 'swords', 'cups', 'batons', 'coins', 'fool'];
  return [...cards].sort((a, b) => order.indexOf(a.suit) - order.indexOf(b.suit) || strength(b) - strength(a));
}
