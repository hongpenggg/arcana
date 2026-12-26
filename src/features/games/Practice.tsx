import { useEffect, useRef, useState } from 'react';
import { createSeed, rngFromSeed } from '../../core/random.js';
import { Button } from '../../ui/Button.js';
import { SegmentedControl } from '../../ui/SegmentedControl.js';
import { Hand } from './Hand.js';
import { CardFace } from './PlayingCard.js';
import { chooseCard, chooseDiscard, viewFor } from './scarto/ai.js';
import { cardName, type Card } from './scarto/cards.js';
import {
  canDiscard, deal, discard, legalCards, legalReason, nextSeat, play, scores, SEATS, SEAT_NAMES, winReason,
  type GameState, type Play, type Seat,
} from './scarto/rules.js';

type Pace = 'step' | 'slow' | 'quick';
const DELAY: Record<Pace, number> = { step: 0, slow: 1500, quick: 550 };

interface Table {
  state: GameState;
  /** 1 to 3: a match is three hands, so that everyone deals once. */
  hand: number;
  totals: [number, number, number];
}

/** The player on the left deals first, so the person leads the first hand. */
const newTable = (hand: number, dealer: Seat, totals: Table['totals']): Table => {
  const state = deal(rngFromSeed(createSeed()), dealer);
  return { hand, totals, state: dealer === 0 ? state : discard(state, chooseDiscard(state.hands[dealer])) };
};

const describe = (p: Play) => `${p.seat === 0 ? 'You play' : `${SEAT_NAMES[p.seat]} plays`} ${cardName(p.card)}.`;

export function Practice() {
  const [table, setTable] = useState(() => newTable(1, 2, [0, 0, 0]));
  const [pace, setPace] = useState<Pace>('slow');
  const [explain, setExplain] = useState(true);
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());
  /** A finished trick stays on the table until it is cleared. */
  const [held, setHeld] = useState(false);
  const [notice, setNotice] = useState('');
  const [announcement, setAnnouncement] = useState('');
  const handRef = useRef<HTMLDivElement>(null);

  const { state, hand, totals } = table;
  const last = state.tricks[state.tricks.length - 1];
  const showing = held && last ? last.plays : state.trick;
  const yourTurn = state.phase === 'play' && state.turn === 0 && !held;
  const computerTurn = state.phase === 'play' && state.turn !== 0 && !held;
  const discarding = state.phase === 'discard';
  const finished = state.phase === 'done' && !held;

  const commit = (id: string) => {
    const next = play(state, id);
    const played = next.tricks.length > state.tricks.length
      ? (next.tricks[next.tricks.length - 1] as { plays: Play[] }).plays
      : next.trick;
    let text = describe(played[played.length - 1] as Play);
    if (next.tricks.length > state.tricks.length) {
      const winner = (next.tricks[next.tricks.length - 1] as { winner: Seat }).winner;
      text += ` ${winner === 0 ? 'You take' : `${SEAT_NAMES[winner]} takes`} the trick. ${winReason(played)}`;
      setHeld(true);
    }
    setAnnouncement(text);
    setNotice('');
    setTable({ ...table, state: next });
  };
  const computerPlay = () => commit(chooseCard(viewFor(state, state.turn)));

  // The timers below must see the latest state, so they call through a ref.
  const actions = useRef({ computerPlay, clear: () => setHeld(false) });
  actions.current = { computerPlay, clear: () => setHeld(false) };

  useEffect(() => {
    if (pace === 'step') return;
    if (computerTurn) {
      const t = setTimeout(() => actions.current.computerPlay(), DELAY[pace]);
      return () => clearTimeout(t);
    }
    // With explanations on, the person clears each trick so there is time to read why.
    if (held && !explain) {
      const t = setTimeout(() => actions.current.clear(), DELAY[pace] * 1.5);
      return () => clearTimeout(t);
    }
  }, [computerTurn, held, explain, pace, state]);

  const yourHand = state.hands[0];
  const legal = yourTurn ? legalCards(yourHand, state.trick) : [];
  const enabled = new Set(
    discarding ? yourHand.filter((c) => canDiscard(yourHand, c)).map((c) => c.id) : legal.map((c) => c.id),
  );

  const choose = (card: Card) => {
    if (discarding) {
      if (!enabled.has(card.id)) {
        const why = `${cardName(card)} cannot be discarded: kings, trump 20, the Fool and usually trump 1 must stay.`;
        setNotice(why);
        return;
      }
      const next = new Set(picked);
      if (!next.delete(card.id) && next.size < 3) next.add(card.id);
      setPicked(next);
      setNotice(`${next.size} of 3 chosen.`);
      return;
    }
    if (yourTurn && enabled.has(card.id)) {
      commit(card.id);
      return;
    }
    setNotice(yourTurn ? `${cardName(card)} cannot be played. ${legalReason(yourHand, state.trick)}` : 'It is not your turn yet.');
  };

  const makeDiscard = () => {
    setTable({ ...table, state: discard(state, [...picked]) });
    setPicked(new Set());
    setNotice('');
    setAnnouncement('Three cards discarded. The player on your right leads.');
    handRef.current?.focus();
  };

  const result = scores(state);
  const nextHand = () => {
    const carried = totals.map((t, i) => t + (result[i as Seat].score)) as Table['totals'];
    setTable(hand === 3 ? newTable(1, 2, [0, 0, 0]) : newTable(hand + 1, nextSeat(state.dealer), carried));
    setHeld(false);
    setPicked(new Set());
    setNotice('');
    setAnnouncement(hand === 3 ? 'New match dealt.' : 'Next hand dealt.');
  };

  const prompt = discarding
    ? 'You are the dealer. You have 28 cards: choose three to discard. Their points count for you.'
    : finished
      ? 'Every card has been played.'
      : held && last
        ? `${last.winner === 0 ? 'You take' : `${SEAT_NAMES[last.winner]} takes`} the trick.`
        : yourTurn
          ? state.trick.length === 0 ? 'Your lead.' : 'Your turn.'
          : `${SEAT_NAMES[state.turn]} to play.`;

  return (
    <section aria-labelledby="practice-heading">
      <h2 id="practice-heading" className="sr-only">
        Practice hand
      </h2>
      <p role="status" aria-live="polite" className="sr-only">
        {announcement}
      </p>

      <div className="mb-5 flex flex-wrap items-end gap-x-8 gap-y-3">
        <SegmentedControl
          label="Computer pace"
          value={pace}
          onChange={setPace}
          options={[
            { value: 'step', label: 'One card per click' },
            { value: 'slow', label: 'Unhurried' },
            { value: 'quick', label: 'Quick' },
          ]}
        />
        <label className="flex min-h-touch cursor-pointer items-center gap-3">
          <input type="checkbox" className="h-5 w-5 accent-[var(--accent)]" checked={explain} onChange={(e) => setExplain(e.target.checked)} />
          Explain each turn
        </label>
      </div>

      <div className="scarto-layout">
        <div className="baize">
          {([2, 1] as const).map((seat) => (
            <p key={seat} className={`seat seat-${seat}`}>
              <strong>{SEAT_NAMES[seat]}</strong>
              <span>{state.hands[seat].length} cards{state.dealer === seat ? ', dealer' : ''}</span>
            </p>
          ))}
          <ul className="trick" aria-label="Cards on the table">
            {SEATS.map((seat) => {
              const p = showing.find((x) => x.seat === seat);
              const won = held && last?.winner === seat;
              return (
                <li key={seat} className={`trick-slot slot-${seat} ${won ? 'won' : ''}`}>
                  {p ? (
                    <span className="played" role="img" aria-label={`${SEAT_NAMES[seat]}: ${cardName(p.card)}`} data-card={p.card.id}>
                      <CardFace card={p.card} />
                    </span>
                  ) : (
                    <span className="played empty" aria-hidden="true" />
                  )}
                </li>
              );
            })}
          </ul>
          <div className="table-talk">
            <p className="font-display text-xl" data-testid="prompt">{prompt}</p>
            {explain && held && last && <p>{winReason(last.plays)}</p>}
            {explain && yourTurn && <p>{legalReason(yourHand, state.trick)}</p>}
            <div className="flex flex-wrap justify-center gap-3">
              {held && <Button onClick={() => setHeld(false)}>{state.phase === 'done' ? 'Count the cards' : 'Next trick'}</Button>}
              {computerTurn && pace === 'step' && <Button onClick={computerPlay}>Next card</Button>}
              {discarding && (
                <Button onClick={makeDiscard} disabled={picked.size !== 3}>
                  Discard {picked.size} of 3
                </Button>
              )}
              {finished && <Button onClick={nextHand}>{hand === 3 ? 'Start a new match' : 'Deal again'}</Button>}
            </div>
          </div>
        </div>

        <div className="score-pad">
          <table>
            <caption>Hand {hand} of 3, trick {Math.min(state.tricks.length + 1, 25)} of 25</caption>
            <thead>
              <tr>
                <th scope="col">Player</th>
                <th scope="col">Tricks</th>
                <th scope="col">{finished ? 'Points' : 'So far'}</th>
                <th scope="col">Match</th>
              </tr>
            </thead>
            <tbody>
              {SEATS.map((s) => (
                <tr key={s}>
                  <th scope="row">{SEAT_NAMES[s]}</th>
                  <td>{result[s].tricks}</td>
                  <td>{finished ? result[s].taken : '–'}</td>
                  <td>{signed(totals[s] + (finished ? result[s].score : 0))}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            {finished
              ? `The three piles make 78 points. Each player’s score is their points minus 26: ${SEATS.map((s) => `${SEAT_NAMES[s]} ${signed(result[s].score)}`).join(', ')}.`
              : 'Points are counted when the hand ends.'}
          </p>
          {finished && hand === 3 && <p className="font-bold">{matchResult(SEATS.map((s) => totals[s] + result[s].score))}</p>}
        </div>
      </div>

      <div ref={handRef} tabIndex={-1} className="mt-6">
        <h3 className="mb-2 text-xl">Your hand</h3>
        {notice && <p className="mb-3 max-w-reading" role="alert">{notice}</p>}
        {yourHand.length > 0 ? (
          <Hand cards={yourHand} enabled={enabled} selected={discarding ? picked : undefined} onChoose={choose} label="Your hand" dim={yourTurn || discarding} />
        ) : (
          <p>No cards left.</p>
        )}
        <p className="mt-3 text-sm text-on-ground-muted">Keyboard: arrow keys move along the hand, Enter plays the card.</p>
      </div>
    </section>
  );
}

const signed = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');

function matchResult(totals: number[]): string {
  const low = Math.min(...totals);
  const losers = SEATS.filter((s) => totals[s] === low).map((s) => SEAT_NAMES[s]);
  if (losers.length === 3) return 'The match is level.';
  if (losers.includes('You')) return losers.length === 1 ? 'You have the lowest total and lose the match.' : 'You share the lowest total.';
  return `${losers.join(' and ')} ${losers.length > 1 ? 'share the lowest total' : 'has the lowest total'} and loses the match. You are safe.`;
}
