/**
 * Computer players. They are given a View, which holds only what that seat may know:
 * its own hand, the cards on the table and the cards already played.
 *
 * Heuristics: discard from the shortest suits, keeping points where possible; lead a king
 * early in a suit, otherwise a cheap card from the longest suit; when last to a trick, win
 * it with the most valuable winner; when second, win only with a safe high card or a cheap
 * trump into a rich trick; otherwise throw the cheapest card, spending the Fool to save a
 * valuable one.
 */
import { points, strength, type Card } from './cards.js';
import { canDiscard, legalCards, winningPlay, type GameState, type Play, type Seat, STOCK_SIZE } from './rules.js';

export interface View {
  seat: Seat;
  hand: readonly Card[];
  trick: readonly Play[];
  /** Every card played in finished tricks. */
  seen: readonly Card[];
}

export function viewFor(state: GameState, seat: Seat): View {
  return { seat, hand: state.hands[seat], trick: state.trick, seen: state.tricks.flatMap((t) => t.plays.map((p) => p.card)) };
}

const cheapness = (a: Card, b: Card) => points(a) - points(b) || strength(a) - strength(b);
const cheapest = (cards: readonly Card[]): Card => [...cards].sort(cheapness)[0] as Card;

export function chooseDiscard(hand: readonly Card[]): string[] {
  const chosen: Card[] = [];
  while (chosen.length < STOCK_SIZE) {
    const left = hand.filter((c) => !chosen.includes(c));
    const length = (c: Card) => left.filter((o) => o.suit === c.suit).length;
    const options = left.filter((c) => canDiscard(hand, c));
    // Suit cards before trumps; short suits first; then the richer card, which is safe once discarded.
    options.sort(
      (a, b) =>
        Number(a.suit === 'trumps') - Number(b.suit === 'trumps') ||
        length(a) - length(b) ||
        points(b) - points(a) ||
        strength(a) - strength(b),
    );
    chosen.push(options[0] as Card);
  }
  return chosen.map((c) => c.id);
}

function lead(view: View, legal: Card[]): Card {
  const plain = legal.filter((c) => c.suit !== 'trumps' && c.suit !== 'fool');
  const freshKing = plain.find(
    (c) =>
      c.rank === 14 &&
      !view.seen.some((s) => s.suit === c.suit) &&
      view.hand.filter((h) => h.suit === c.suit).length <= 7,
  );
  if (freshKing) return freshKing;
  const length = (c: Card) => view.hand.filter((h) => h.suit === c.suit).length;
  const low = plain.filter((c) => points(c) === 1).sort((a, b) => length(b) - length(a) || strength(a) - strength(b));
  if (low[0]) return low[0];
  const lowTrump = legal.filter((c) => c.suit === 'trumps' && points(c) === 1).sort(cheapness);
  return lowTrump[0] ?? cheapest(legal.filter((c) => c.suit !== 'fool').length ? legal.filter((c) => c.suit !== 'fool') : legal);
}

export function chooseCard(view: View): string {
  const legal = legalCards(view.hand, view.trick);
  if (legal.length === 1) return (legal[0] as Card).id;
  if (view.trick.length === 0) return lead(view, legal).id;

  const fool = legal.find((c) => c.suit === 'fool');
  const others = legal.filter((c) => c.suit !== 'fool');
  const best = winningPlay(view.trick);
  const beats = (c: Card) => winningPlay([...view.trick, { seat: view.seat, card: c }])?.card.id === c.id;
  const winners = best ? others.filter(beats) : [];
  const onTable = view.trick.reduce((n, p) => n + points(p.card), 0);

  if (winners.length > 0) {
    if (view.trick.length === 2) {
      // Last to play: the trick is certain, so bank the richest winner, using the weakest of equals.
      return ([...winners].sort((a, b) => points(b) - points(a) || strength(a) - strength(b))[0] as Card).id;
    }
    const king = winners.find((c) => c.suit !== 'trumps' && c.rank === 14);
    if (king && !view.seen.some((s) => s.suit === king.suit)) return king.id;
    if (onTable >= 4) {
      const trump = winners.filter((c) => c.suit === 'trumps' && points(c) === 1).sort((a, b) => strength(b) - strength(a));
      if (trump[0]) return trump[0].id;
    }
  }

  const losers = others.filter((c) => !winners.includes(c));
  const throwaway = cheapest(losers.length > 0 ? losers : others);
  if (fool && points(throwaway) >= 3) return fool.id;
  return throwaway.id;
}
