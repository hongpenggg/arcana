import { describe, expect, it } from 'vitest';
import { randomInt, rngFromSeed } from '../../../core/random.js';
import { chooseCard, chooseDiscard, viewFor } from './ai.js';
import { buildDeck, makeCard, points, sortHand, strength, type Card, type Suit } from './cards.js';
import {
  canDiscard, deal, discard, legalCards, legalReason, pileValue, play, scores, winningPlay, winReason,
  type GameState, type Play, type Seat,
} from './rules.js';

const c = (suit: Suit, rank: number) => makeCard(suit, rank);
const trick = (...cards: Card[]): Play[] => cards.map((card, i) => ({ seat: i as Seat, card }));
const seed = (n: number) => (n * 2654435761 >>> 0).toString(16).padStart(8, '0').repeat(4);

describe('pack', () => {
  it('has 78 distinct cards: four suits of 14, 21 trumps and the Fool', () => {
    const deck = buildDeck();
    expect(new Set(deck.map((d) => d.id)).size).toBe(78);
    expect(deck.filter((d) => d.suit === 'trumps')).toHaveLength(21);
    expect(deck.filter((d) => d.suit === 'cups')).toHaveLength(14);
    expect(deck.reduce((n, d) => n + points(d), 0)).toBe(129);
  });
  it('ranks long suits upwards and round suits backwards below the courts', () => {
    expect(strength(c('swords', 10))).toBeGreaterThan(strength(c('swords', 1)));
    expect(strength(c('cups', 1))).toBeGreaterThan(strength(c('cups', 10)));
    expect(strength(c('coins', 11))).toBeGreaterThan(strength(c('coins', 1)));
    expect(strength(c('batons', 14))).toBeGreaterThan(strength(c('batons', 13)));
  });
  it('puts trump 20 above trump 21', () => {
    expect(strength(c('trumps', 20))).toBeGreaterThan(strength(c('trumps', 21)));
    expect(winningPlay(trick(c('trumps', 21), c('trumps', 20), c('trumps', 2)))?.card.rank).toBe(20);
    expect(winReason(trick(c('trumps', 21), c('trumps', 20), c('trumps', 2)))).toContain('ranks above trump 21');
  });
});

describe('legal plays', () => {
  const hand = [c('cups', 3), c('swords', 5), c('trumps', 4), c('fool', 0)];
  it('must follow suit, or use the Fool', () => {
    expect(legalCards(hand, trick(c('cups', 14))).map((x) => x.id)).toEqual(['cups-3', 'major-0']);
  });
  it('must trump when void, or use the Fool', () => {
    expect(legalCards(hand, trick(c('coins', 2))).map((x) => x.id)).toEqual(['major-4', 'major-0']);
    expect(legalReason(hand, trick(c('coins', 2)))).toContain('must play a trump');
  });
  it('may play anything when void in the suit and in trumps', () => {
    expect(legalCards([c('cups', 3), c('swords', 5)], trick(c('coins', 2)))).toHaveLength(2);
  });
  it('lets the card after a led Fool set the suit', () => {
    expect(legalCards(hand, trick(c('fool', 0)))).toHaveLength(4);
    expect(legalCards(hand, trick(c('fool', 0), c('swords', 9))).map((x) => x.id)).toEqual(['swords-5', 'major-0']);
  });
});

describe('winning and counting', () => {
  it('gives the trick to a trump over the led suit, never to the Fool', () => {
    expect(winningPlay(trick(c('cups', 14), c('trumps', 1), c('cups', 1)))?.seat).toBe(1);
    expect(winningPlay(trick(c('fool', 0), c('cups', 10), c('swords', 14)))?.seat).toBe(1);
  });
  it('counts a trick as its points minus 2, adding 1 to a two-card pile', () => {
    expect(pileValue([c('cups', 14), c('cups', 13), c('cups', 2)])).toBe(8);
    expect(pileValue([c('cups', 14), c('cups', 2), c('fool', 0)])).toBe(5);
  });
  it('restricts the discard', () => {
    const hand = [c('trumps', 1), c('cups', 14), c('trumps', 20), c('fool', 0), c('cups', 13)];
    expect(hand.map((x) => canDiscard(hand, x))).toEqual([false, false, false, false, true]);
    expect(canDiscard([c('trumps', 1), c('cups', 2)], c('trumps', 1))).toBe(true);
    expect(canDiscard([c('trumps', 1), c('trumps', 2)], c('trumps', 1))).toBe(false);
    expect(canDiscard([c('trumps', 1), c('fool', 0)], c('trumps', 1))).toBe(false);
  });
  it('sorts a hand with trumps first and the strongest of each suit leading', () => {
    expect(sortHand([c('cups', 10), c('fool', 0), c('cups', 1), c('trumps', 21), c('trumps', 20)]).map((x) => x.id)).toEqual(
      ['major-20', 'major-21', 'cups-1', 'cups-10', 'major-0'],
    );
  });
});

function allCards(s: GameState): Card[] {
  return [
    ...s.hands.flat(),
    ...s.discards,
    ...s.trick.map((p) => p.card),
    ...s.tricks.flatMap((t) => t.plays.map((p) => p.card)),
  ];
}

/** Plays one hand, checking conservation after every card. `computer` chooses which seats use the AI. */
function playOut(n: number, computer: (seat: Seat) => boolean) {
  const rng = rngFromSeed(seed(n + 1));
  const pick = <T,>(xs: T[]) => xs[randomInt(rng, xs.length)] as T;
  let s = deal(rng);
  const hand = s.hands[s.dealer];
  const random3: string[] = [];
  while (random3.length < 3) {
    const options = hand.filter((x) => !random3.includes(x.id) && canDiscard(hand, x));
    random3.push(pick(options).id);
  }
  s = discard(s, computer(s.dealer) ? chooseDiscard(hand) : random3);
  while (s.phase === 'play') {
    const legal = legalCards(s.hands[s.turn], s.trick);
    const id = computer(s.turn) ? chooseCard(viewFor(s, s.turn)) : pick(legal).id;
    expect(legal.map((x) => x.id)).toContain(id);
    s = play(s, id);
    const cards = allCards(s);
    expect(cards).toHaveLength(78);
    expect(new Set(cards.map((x) => x.id)).size).toBe(78);
  }
  return s;
}

describe('whole hands', () => {
  it.each([
    ['random players', () => false],
    ['computer players', () => true],
  ])('conserve the pack and always count 78 points: %s', (_, who) => {
    for (let n = 0; n < 200; n++) {
      const s = playOut(n, who);
      expect(s.tricks).toHaveLength(25);
      const result = scores(s);
      expect(result.reduce((t, r) => t + r.taken, 0)).toBe(78);
      expect(result.reduce((t, r) => t + r.score, 0)).toBe(0);
    }
  }, 60_000);

  it('gives the computer strategy a clear edge over random play', () => {
    let total = 0;
    for (let n = 0; n < 200; n++) total += scores(playOut(n, (seat) => seat === 0))[0].score;
    expect(total / 200).toBeGreaterThan(5);
  }, 60_000);

  it('is reproducible from a seed', () => {
    expect(deal(rngFromSeed(seed(9)))).toEqual(deal(rngFromSeed(seed(9))));
  });

  it('refuses illegal actions', () => {
    const s = deal(rngFromSeed(seed(3)), 0);
    expect(() => play(s, s.hands[0][0]!.id)).toThrow();
    expect(() => discard(s, ['cups-1'])).toThrow();
    const d = discard(s, chooseDiscard(s.hands[0]));
    expect(d.turn).toBe(1);
    expect(() => play(d, d.hands[0][0]!.id)).toThrow();
  });
});

describe('computer players', () => {
  it('choose without seeing hidden cards', () => {
    for (let n = 0; n < 50; n++) {
      let s = deal(rngFromSeed(seed(n + 500)), 0);
      s = discard(s, chooseDiscard(s.hands[0]));
      for (let k = 0; k < n % 40; k++) s = play(s, chooseCard(viewFor(s, s.turn)));
      const others = ([0, 1, 2] as Seat[]).filter((x) => x !== s.turn) as [Seat, Seat];
      const swapped: GameState = { ...s, hands: [...s.hands] as GameState['hands'], discards: [] };
      swapped.hands[others[0]] = s.hands[others[1]];
      swapped.hands[others[1]] = s.hands[others[0]];
      expect(chooseCard(viewFor(swapped, swapped.turn))).toBe(chooseCard(viewFor(s, s.turn)));
    }
  });
});
