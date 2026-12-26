import { useState, type ReactNode } from 'react';
import { Button } from '../../ui/Button.js';
import { Hand } from './Hand.js';
import { CardFace } from './PlayingCard.js';
import { cardName, makeCard, points, type Card } from './scarto/cards.js';
import { legalCards, legalReason, pileValue, winReason, winningPlay, type Play, type Seat, SEAT_NAMES } from './scarto/rules.js';

function Row({ cards, note }: { cards: Card[]; note: string }) {
  return (
    <figure className="example-row">
      <ul>
        {cards.map((c) => (
          <li key={c.id} role="img" aria-label={cardName(c)}>
            <CardFace card={c} />
          </li>
        ))}
      </ul>
      <figcaption>{note}</figcaption>
    </figure>
  );
}

/** An opponent or two have played; choose your card. Uses the same rules as the practice hand. */
function Drill({ table, hand, reply }: { table: Card[]; hand: Card[]; reply?: Card }) {
  const [chosen, setChosen] = useState<Card | null>(null);
  const [refused, setRefused] = useState<Card | null>(null);
  const before: Play[] = table.map((card, i) => ({ seat: (reply ? 2 : 3 - table.length + i) as Seat, card }));
  const enabled = new Set(legalCards(hand, before).map((c) => c.id));
  const trick: Play[] = chosen
    ? [...before, { seat: 0 as Seat, card: chosen }, ...(reply ? [{ seat: 1 as Seat, card: reply }] : [])]
    : before;
  const winner = trick.length === 3 ? winningPlay(trick) : null;
  return (
    <div className="drill">
      <ul className="example-row" aria-label="Cards on the table">
        {trick.map((p) => (
          <li key={p.card.id} className="text-center text-sm" data-card={p.card.id}>
            <span role="img" aria-label={cardName(p.card)}>
              <CardFace card={p.card} />
            </span>
            {SEAT_NAMES[p.seat]}
          </li>
        ))}
      </ul>
      {!chosen && (
        <>
          <p>Your cards. Choose one.</p>
          <Hand
            cards={hand}
            enabled={enabled}
            label="Tutorial hand"
            onChoose={(c) => (enabled.has(c.id) ? setChosen(c) : setRefused(c))}
          />
        </>
      )}
      <p role="status" aria-live="polite">
        {chosen
          ? `You played ${cardName(chosen)}. ${winner ? `${winner.seat === 0 ? 'You take' : `${SEAT_NAMES[winner.seat]} takes`} the trick. ${winReason(trick)}` : ''}`
          : refused
            ? `Not ${cardName(refused)}. ${legalReason(hand, before)}`
            : ''}
      </p>
      {chosen && (
        <Button variant="quiet" onClick={() => { setChosen(null); setRefused(null); }}>
          Try another card
        </Button>
      )}
    </div>
  );
}

const counted = [makeCard('swords', 14), makeCard('trumps', 1), makeCard('cups', 3)];

const STEPS: { title: string; body: ReactNode }[] = [
  {
    title: 'Win the cards worth counting',
    body: (
      <>
        <p>
          Scarto is a game for three. Each hand has 25 tricks: everyone plays one card, and one player takes all three. What
          matters is less how many tricks you take than which cards are in them.
        </p>
        <p>
          There are 78 points to be had, so an even share is 26. Finish above 26 and your score is positive; finish below and it
          is negative. A match is three hands, one deal each, and the lowest total loses.
        </p>
      </>
    ),
  },
  {
    title: 'The pack and the deal',
    body: (
      <>
        <p>
          Four suits (swords, batons, cups and coins) of 14 cards each: ten numbers, then jack, cavalier, queen and king. Then 21
          numbered trumps, and the Fool, which has no number and no suit.
        </p>
        <Row cards={[makeCard('swords', 14), makeCard('batons', 12), makeCard('cups', 1), makeCard('coins', 13), makeCard('trumps', 21), makeCard('fool', 0)]} note="One of each kind." />
        <p>
          The dealer gives everyone 25 cards, takes the last three as well, and discards any three. Kings, trump 20 and the Fool
          may not be discarded, nor may trump 1 unless it is the dealer’s only trump and they do not hold the Fool.
        </p>
      </>
    ),
  },
  {
    title: 'Which card is higher',
    body: (
      <>
        <p>In swords and batons, the order is what you expect: king, queen, cavalier, jack, then 10 down to 1.</p>
        <Row cards={[makeCard('swords', 14), makeCard('swords', 11), makeCard('swords', 10), makeCard('swords', 1)]} note="Swords, strongest first." />
        <p>In cups and coins the numbers run backwards: the ace is strongest and the ten weakest.</p>
        <Row cards={[makeCard('cups', 14), makeCard('cups', 11), makeCard('cups', 1), makeCard('cups', 10)]} note="Cups, strongest first." />
        <p>Trumps beat every suit card. Higher numbers win, with one exception: 20, the Angel, beats 21, the World.</p>
        <Row cards={[makeCard('trumps', 20), makeCard('trumps', 21), makeCard('trumps', 19)]} note="The three highest trumps, strongest first." />
      </>
    ),
  },
  {
    title: 'Playing a trick',
    body: (
      <>
        <p>
          Play goes counter-clockwise. You must follow the suit that was led if you can. If you cannot, you must play a trump if
          you have one. You never have to beat the card already there.
        </p>
        <p>The left player leads the cavalier of cups, and the right player will play after you.</p>
        <Drill
          table={[makeCard('cups', 12)]}
          hand={[makeCard('cups', 14), makeCard('cups', 4), makeCard('trumps', 7), makeCard('swords', 9)]}
          reply={makeCard('cups', 2)}
        />
        <p>Now a suit you do not hold.</p>
        <Drill
          table={[makeCard('coins', 14)]}
          hand={[makeCard('cups', 4), makeCard('trumps', 3), makeCard('trumps', 15), makeCard('swords', 9)]}
          reply={makeCard('coins', 3)}
        />
      </>
    ),
  },
  {
    title: 'The Fool excuses you',
    body: (
      <>
        <p>
          You may play the Fool at any time instead of following suit or trumping. It cannot win, and it cannot be captured: it
          stays with you and counts 4 points for you. If the Fool is led, the next card sets the suit.
        </p>
        <p>Here the queen of swords is your only sword. Do you have to give it up?</p>
        <Drill table={[makeCard('swords', 14), makeCard('swords', 5)]} hand={[makeCard('swords', 13), makeCard('fool', 0), makeCard('cups', 7)]} />
      </>
    ),
  },
  {
    title: 'Counting',
    body: (
      <>
        <p>
          Kings, trump 20 and trump 1 are worth 5 points each. Queens and the Fool are worth 4, cavaliers 3, jacks 2, and every
          other card 1.
        </p>
        <p>
          At the end, each player counts their cards in threes, adding the three values and subtracting 2. A trick that held the
          Fool has only two cards left, so add 1 to it before subtracting. The Fool is counted by itself.
        </p>
        <Row cards={counted} note={`${counted.map(points).join(' + ')} − 2 = ${pileValue(counted)} points.`} />
        <p>The three players’ counts always add to 78.</p>
      </>
    ),
  },
];

export function Tutorial({ onPractise }: { onPractise: () => void }) {
  const [at, setAt] = useState(0);
  const step = STEPS[at] as (typeof STEPS)[number];
  const go = (to: number) => {
    setAt(to);
    requestAnimationFrame(() => document.getElementById('lesson-title')?.focus());
  };
  return (
    <div className="tutorial">
      <nav aria-label="Lessons">
        <ol>
          {STEPS.map((s, i) => (
            <li key={s.title}>
              <button type="button" aria-current={i === at ? 'step' : undefined} onClick={() => go(i)}>
                {s.title}
              </button>
            </li>
          ))}
        </ol>
      </nav>
      <section aria-labelledby="lesson-title" className="lesson">
        <h2 id="lesson-title" tabIndex={-1} className="text-2xl">
          {step.title}
        </h2>
        <div key={at} className="space-y-4">{step.body}</div>
        <div className="mt-8 flex flex-wrap gap-3">
          {at > 0 && (
            <Button variant="quiet" onClick={() => go(at - 1)}>
              Previous lesson
            </Button>
          )}
          {at < STEPS.length - 1 ? (
            <Button onClick={() => go(at + 1)}>Next lesson</Button>
          ) : (
            <Button onClick={onPractise}>Play a practice hand</Button>
          )}
        </div>
      </section>
    </div>
  );
}
