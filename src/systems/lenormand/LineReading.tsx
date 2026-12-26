import { useState } from 'react';
import { Link } from 'react-router';
import type { LenormandResult } from '../../core/types.js';
import { CardFace } from './CardFace.js';
import { adjacentPairs, focusIndex, mirroredPairs, polarityBalance, readPair, repeatedThemes, type PairReading } from './combinations.js';
import { getCard } from './data.js';
import { positionName } from './engine.js';

/** Two cards and the sentence they make together. */
export function PairSentence({ pair }: { pair: PairReading }) {
  const [a, b] = pair.pair.map(getCard);
  return (
    <div className="len-sentence">
      <p className="len-sum">
        {a!.name} <span aria-hidden="true">+</span>
        <span className="sr-only">with</span> {b!.name}
      </p>
      <p className="len-meaning">{pair.meaning}</p>
      <p className="text-sm text-muted">
        {pair.source === 'curated'
          ? 'Written for this pair (Arcana editorial).'
          : `Composed from the two cards: “${a!.noun}” from ${a!.name}, described by “${b!.modifier}” from ${b!.name}. A starting point, not a traditional phrase.`}
      </p>
    </div>
  );
}

export function Balance({ cards }: { cards: number[] }) {
  const balance = polarityBalance(cards);
  const themes = repeatedThemes(cards);
  const leaning = {
    favourable: 'It leans favourable.',
    unfavourable: 'It leans difficult.',
    even: 'It is evenly weighted.',
  }[balance.leaning];
  return (
    <section>
      <h3 className="text-xl">Balance and repeated themes</h3>
      <p>
        {balance.favourable} favourable, {balance.unfavourable} difficult, {balance.neutral} neutral and {balance.mixed} mixed cards. {leaning}
      </p>
      {themes.length > 0 && (
        <ul className="list-disc pl-5">
          {themes.map((t) => (
            <li key={t.theme}>
              {t.label}: {t.cards.map((n) => getCard(n).name).join(', ')}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function CardMeaning({ n, heading }: { n: number; heading?: string }) {
  const card = getCard(n);
  return (
    <article className="len-meaning-block">
      <h3 className="text-xl">
        {heading ? `${heading}: ` : ''}
        {card.name}
      </h3>
      <p className="text-sm text-muted">{card.keywords.join(', ')}</p>
      <p>{card.traditional}</p>
      <p>
        <strong>Today:</strong> {card.modern}
      </p>
      <details>
        <summary>Love, work and money</summary>
        <p>Love: {card.love}</p>
        <p>Work: {card.work}</p>
        <p>Money: {card.money}</p>
      </details>
      <Link className="text-link text-sm" to={`/encyclopedia/lenormand/${n}`}>
        More about {card.name}
      </Link>
    </article>
  );
}

export function LineReading({ result, compact = false }: { result: LenormandResult; compact?: boolean }) {
  const { cards } = result;
  const [pick, setPick] = useState<number[]>([0, 1]);
  const pairs = adjacentPairs(cards);
  const focus = focusIndex(cards.length);

  const choose = (i: number) => {
    const [first] = pick;
    setPick(pick.length === 1 && Math.abs(first! - i) === 1 ? [Math.min(first!, i), Math.max(first!, i)] : [i]);
  };

  if (compact) {
    return (
      <div className="len-compact">
        <ol className="len-line">
          {cards.map((n, i) => (
            <li key={n} className="len-slot">
              <CardFace n={n} label={`${positionName(result, i)}: ${getCard(n).name}`} />
            </li>
          ))}
        </ol>
        <ul className="space-y-1">
          {pairs.map((p) => (
            <li key={p.pair.join('-')}>
              <strong>
                {getCard(p.pair[0]).name} and {getCard(p.pair[1]).name}:
              </strong>{' '}
              {p.meaning}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const chosenPair = pick.length === 2 ? readPair(cards[pick[0]!]!, cards[pick[1]!]!) : null;

  return (
    <div className="space-y-8">
      <div>
        <p className="mb-3 max-w-reading">Choose two neighbouring cards, or the join between them, to read them together.</p>
        <div className="len-scroller" role="group" aria-label="The line, left to right">
          <div className="len-line">
            {cards.map((n, i) => (
              <div className="len-step" key={n}>
                {i > 0 && (
                  <button
                    type="button"
                    className="len-join"
                    aria-pressed={pick.length === 2 && pick[1] === i}
                    aria-label={`Read ${getCard(cards[i - 1]!).name} with ${getCard(n).name}`}
                    onClick={() => setPick([i - 1, i])}
                  >
                    <span aria-hidden="true">+</span>
                  </button>
                )}
                <figure className="len-slot">
                  <button type="button" className="len-pick" aria-pressed={pick.includes(i)} onClick={() => choose(i)}>
                    <CardFace n={n} />
                  </button>
                  <figcaption>
                    {positionName(result, i)}
                    {focus === i && result.method === 'custom-line' ? ' (centre)' : ''}
                  </figcaption>
                </figure>
              </div>
            ))}
          </div>
        </div>
        <div aria-live="polite">
          {chosenPair ? (
            <PairSentence pair={chosenPair} />
          ) : (
            <div className="len-sentence">
              <p className="len-sum">{getCard(cards[pick[0]!]!).name}</p>
              <p className="len-meaning">{getCard(cards[pick[0]!]!).traditional}</p>
              <p className="text-sm text-muted">Now choose a neighbour.</p>
            </div>
          )}
        </div>
      </div>

      <section>
        <h2 className="text-2xl">The line, pair by pair</h2>
        <ol className="len-pairlist">
          {pairs.map((p) => (
            <li key={p.pair.join('-')}>
              <strong>
                {getCard(p.pair[0]).name} and {getCard(p.pair[1]).name}.
              </strong>{' '}
              {p.meaning} {p.source === 'composed' && <span className="text-sm text-muted">(composed)</span>}
            </li>
          ))}
        </ol>
        {focus !== null && (
          <p className="mt-3">
            The centre card, <strong>{getCard(cards[focus]!).name}</strong>, is what the line is about. Read the others as describing it.
          </p>
        )}
        {mirroredPairs(cards).length > 0 && (
          <>
            <h3 className="mt-5 text-xl">Mirrored pairs</h3>
            <ul className="len-pairlist">
              {mirroredPairs(cards).map(({ positions: [i, j], reading }) => (
                <li key={i}>
                  <strong>
                    Cards {i + 1} and {j + 1}.
                  </strong>{' '}
                  {reading.meaning} {reading.source === 'composed' && <span className="text-sm text-muted">(composed)</span>}
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <Balance cards={cards} />

      <section>
        <h2 className="text-2xl">Card by card</h2>
        <div className="len-meanings">
          {cards.map((n, i) => (
            <CardMeaning key={n} n={n} heading={positionName(result, i)} />
          ))}
        </div>
      </section>
    </div>
  );
}
