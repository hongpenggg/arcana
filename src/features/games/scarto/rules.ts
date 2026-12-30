/**
 * Scarto, the three-player tarot game of Piedmont, as described in Wikipedia's "Scarto"
 * article (citing Michael Dummett, The Game of Tarot, 1980, p. 276). Pure and immutable.
 */
import { randomInt, shuffle } from '../../../core/random.js';
import type { Rng } from '../../../core/types.js';
import { buildDeck, cardName, points, strength, SUIT_NAMES, type Card, type Suit } from './cards.js';

/** 0 is the person; play passes counter-clockwise: 0, then 1 (on the right), then 2 (on the left). */
export type Seat = 0 | 1 | 2;
export const SEATS: readonly Seat[] = [0, 1, 2];
export const SEAT_NAMES = ['You', 'Right player', 'Left player'] as const;
export const nextSeat = (seat: Seat): Seat => ((seat + 1) % 3) as Seat;

export const HAND_SIZE = 25;
export const STOCK_SIZE = 3;

export interface Play {
  seat: Seat;
  card: Card;
}
export interface Trick {
  plays: Play[];
  winner: Seat;
}

export interface GameState {
  dealer: Seat;
  phase: 'discard' | 'play' | 'done';
  hands: [Card[], Card[], Card[]];
  /** The three cards dealt aside, which the dealer has added to their hand. */
  stock: Card[];
  /** The dealer's three discards, which count for the dealer. */
  discards: Card[];
  turn: Seat;
  trick: Play[];
  tricks: Trick[];
}

/** 25 cards each and 3 for the stock; the dealer takes the stock and must then discard three. */
export function deal(rng: Rng, dealer: Seat = randomInt(rng, 3) as Seat): GameState {
  const deck = shuffle(rng, buildDeck());
  const hands = SEATS.map((s) => deck.slice(s * HAND_SIZE, (s + 1) * HAND_SIZE)) as GameState['hands'];
  const stock = deck.slice(3 * HAND_SIZE);
  hands[dealer] = [...hands[dealer], ...stock];
  return { dealer, phase: 'discard', hands, stock, discards: [], turn: dealer, trick: [], tricks: [] };
}

/**
 * The dealer may not discard a card worth 5 points or the Fool, except that trump 1 may
 * go when the dealer has no other trump, the Fool counting as one.
 */
export function canDiscard(hand: readonly Card[], card: Card): boolean {
  if (card.suit === 'fool') return false;
  if (points(card) < 5) return true;
  if (card.suit === 'trumps' && card.rank === 1) {
    return !hand.some((c) => c.id !== card.id && (c.suit === 'trumps' || c.suit === 'fool'));
  }
  return false;
}

export function discard(state: GameState, ids: readonly string[]): GameState {
  if (state.phase !== 'discard') throw new Error('The discard has already been made.');
  const hand = state.hands[state.dealer];
  const chosen = hand.filter((c) => ids.includes(c.id));
  if (chosen.length !== STOCK_SIZE || new Set(ids).size !== STOCK_SIZE) throw new Error('Discard exactly three cards.');
  if (!chosen.every((c) => canDiscard(hand, c))) throw new Error('That card may not be discarded.');
  const hands = [...state.hands] as GameState['hands'];
  hands[state.dealer] = hand.filter((c) => !ids.includes(c.id));
  // The player on the dealer's right leads.
  return { ...state, phase: 'play', hands, discards: chosen, turn: nextSeat(state.dealer) };
}

/** The suit that must be followed. If the Fool led, the next card sets it. */
export function ledSuit(trick: readonly Play[]): Suit | null {
  return trick.find((p) => p.card.suit !== 'fool')?.card.suit ?? null;
}

/** Follow suit; if you cannot, play a trump if you can; the Fool may be played at any time. */
export function legalCards(hand: readonly Card[], trick: readonly Play[]): Card[] {
  const led = ledSuit(trick);
  if (led === null) return [...hand];
  const follow = hand.filter((c) => c.suit === led);
  const forced = follow.length > 0 ? follow : hand.filter((c) => c.suit === 'trumps');
  if (forced.length === 0) return [...hand];
  return [...forced, ...hand.filter((c) => c.suit === 'fool')];
}

/** The play currently winning: highest trump, otherwise highest card of the led suit. Never the Fool. */
export function winningPlay(trick: readonly Play[]): Play | null {
  const led = ledSuit(trick);
  if (led === null) return null;
  const trumps = trick.filter((p) => p.card.suit === 'trumps');
  const live = trumps.length > 0 ? trumps : trick.filter((p) => p.card.suit === led);
  return live.reduce((best, p) => (strength(p.card) > strength(best.card) ? p : best));
}

export function play(state: GameState, cardId: string): GameState {
  if (state.phase !== 'play') throw new Error('No card can be played now.');
  const seat = state.turn;
  const hand = state.hands[seat];
  const card = legalCards(hand, state.trick).find((c) => c.id === cardId);
  if (!card) throw new Error(`Illegal play: ${cardId}`);
  const hands = [...state.hands] as GameState['hands'];
  hands[seat] = hand.filter((c) => c.id !== cardId);
  const trick = [...state.trick, { seat, card }];
  if (trick.length < 3) return { ...state, hands, trick, turn: nextSeat(seat) };
  const winner = (winningPlay(trick) as Play).seat;
  const tricks = [...state.tricks, { plays: trick, winner }];
  return { ...state, hands, trick: [], tricks, turn: winner, phase: tricks.length === HAND_SIZE ? 'done' : 'play' };
}

/**
 * One pile a player has won, counted as the cards' points minus 2. A trick that held the
 * Fool has only two cards left, so one point is added first. The Fool counts 4 to whoever
 * played it.
 */
export function pileValue(cards: readonly Card[]): number {
  const kept = cards.filter((c) => c.suit !== 'fool');
  const sum = kept.reduce((n, c) => n + points(c), 0);
  return sum + (kept.length === 2 ? 1 : 0) - 2;
}

export interface Score {
  /** Card points after subtracting 2 from each group of three. The three sum to 78. */
  taken: number;
  /** taken minus 26. The three sum to 0. */
  score: number;
  tricks: number;
}

export function scores(state: GameState): [Score, Score, Score] {
  return SEATS.map((seat) => {
    let taken = 0;
    let tricks = 0;
    if (seat === state.dealer && state.discards.length === STOCK_SIZE) taken += pileValue(state.discards);
    for (const t of state.tricks) {
      if (t.winner === seat) {
        taken += pileValue(t.plays.map((p) => p.card));
        tricks++;
      }
      for (const p of t.plays) if (p.seat === seat && p.card.suit === 'fool') taken += points(p.card);
    }
    return { taken, score: taken - 26, tricks };
  }) as [Score, Score, Score];
}

/** Why the player may (or must) play these cards, in one sentence. */
export function legalReason(hand: readonly Card[], trick: readonly Play[]): string {
  const led = ledSuit(trick);
  if (trick.length === 0) return 'You lead, so you may play any card.';
  if (led === null) return 'The Fool was led, so your card sets the suit. Play anything.';
  const fool = hand.some((c) => c.suit === 'fool') ? ' The Fool may always be played instead.' : '';
  const name = SUIT_NAMES[led].toLowerCase();
  if (hand.some((c) => c.suit === led)) return `${SUIT_NAMES[led]} led and you hold ${name}, so you must follow with one.${fool}`;
  if (hand.some((c) => c.suit === 'trumps')) return `${SUIT_NAMES[led]} led and you have none, so you must play a trump.${fool}`;
  return `${SUIT_NAMES[led]} led and you have neither that suit nor a trump, so any card may go.`;
}

/** Why a completed trick went where it did. */
export function winReason(plays: readonly Play[]): string {
  const best = winningPlay(plays) as Play;
  const led = ledSuit(plays) as Suit;
  const card = best.card;
  let why: string;
  if (card.suit === 'trumps' && led !== 'trumps') why = 'a trump beats any suit card';
  else if (card.suit === 'trumps') why = 'it is the highest trump played';
  else why = `it is the highest of the suit led, ${SUIT_NAMES[led].toLowerCase()}`;
  if (card.suit === 'trumps' && card.rank === 20 && plays.some((p) => p.card.suit === 'trumps' && p.card.rank === 21)) {
    why = 'trump 20, the Angel, ranks above trump 21';
  }
  if ((card.suit === 'cups' || card.suit === 'coins') && card.rank <= 10) {
    if (plays.some((p) => p.card.suit === card.suit && p.card.rank > card.rank && p.card.rank <= 10)) {
      why += '; in cups and coins the lower number is stronger';
    }
  }
  const fool = plays.some((p) => p.card.suit === 'fool') ? ' The Fool cannot win; its player keeps it.' : '';
  return `${cardName(card)} wins because ${why}.${fool}`;
}
