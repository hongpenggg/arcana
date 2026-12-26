import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { RoomShell } from '../../ui/RoomShell.js';
import { SourceList } from '../../ui/SourceList.js';
import { History, Neighbours } from './About.js';
import { CardFace } from './CardFace.js';
import { curatedFor, readPair } from './combinations.js';
import { CARDS, germanInsetLabel, getCard, HISTORY_SOURCE_IDS, insetLabel } from './data.js';
import { PairSentence } from './LineReading.js';
import './styles.css';
import { THEMES, type LenormandCard, type Polarity, type Suit } from './types.js';

const BASE = '/encyclopedia/lenormand';
const POLARITY_WORDS: Record<Polarity, string> = {
  favourable: 'Favourable',
  unfavourable: 'Difficult',
  neutral: 'Neutral',
  mixed: 'Mixed',
};

function matches(card: LenormandCard, query: string): boolean {
  const haystack = [card.name, card.german, ...card.variants, ...card.keywords, insetLabel(card), String(card.n)];
  return haystack.join(' ').toLocaleLowerCase('en').includes(query.trim().toLocaleLowerCase('en'));
}

function Index() {
  const [query, setQuery] = useState('');
  const [polarity, setPolarity] = useState<Polarity | ''>('');
  const [suit, setSuit] = useState<Suit | ''>('');
  const found = CARDS.filter((c) => matches(c, query) && (!polarity || c.polarity === polarity) && (!suit || c.inset.suit === suit));
  return (
    <RoomShell room="lenormand" title="The 36 cards" lede="Each picture, what it has been taken to mean, and how it reads beside the others.">
      <div className="space-y-8">
        <div className="len-controls">
          <label className="block">
            <span className="mb-1 block font-bold">Search by name, keyword or playing card</span>
            <input className="field" type="search" value={query} maxLength={60} onChange={(e) => setQuery(e.target.value)} />
          </label>
          <label className="block">
            <span className="mb-1 block font-bold">Tendency</span>
            <select className="field" value={polarity} onChange={(e) => setPolarity(e.target.value as Polarity | '')}>
              <option value="">Any</option>
              {Object.entries(POLARITY_WORDS).map(([value, word]) => (
                <option key={value} value={value}>
                  {word}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block font-bold">Suit</span>
            <select className="field" value={suit} onChange={(e) => setSuit(e.target.value as Suit | '')}>
              <option value="">Any</option>
              <option value="hearts">Hearts</option>
              <option value="diamonds">Diamonds</option>
              <option value="spades">Spades</option>
              <option value="clubs">Clubs</option>
            </select>
          </label>
        </div>
        <p role="status">{found.length === 0 ? 'No card matches. Try a shorter word.' : `${found.length} of 36 cards`}</p>
        <ul className="len-index">
          {found.map((c) => (
            <li key={c.n}>
              <Link to={`${BASE}/${c.n}`} aria-label={`${c.name}, card ${c.n}`}>
                <CardFace n={c.n} />
              </Link>
            </li>
          ))}
        </ul>
        <Neighbours />
        <History />
      </div>
    </RoomShell>
  );
}

function Entry({ card }: { card: LenormandCard }) {
  const [partner, setPartner] = useState(card.n === 1 ? 2 : 1);
  const [first, setFirst] = useState(true);
  const other = partner === card.n ? (card.n === 1 ? 2 : 1) : partner;
  const previous = getCard(card.n === 1 ? 36 : card.n - 1);
  const next = getCard(card.n === 36 ? 1 : card.n + 1);
  const related = CARDS.filter((c) => c.n !== card.n && c.themes.some((t) => card.themes.includes(t)));

  const facts: [string, string][] = [
    ['German name', card.german],
    ...(card.variants.length ? [['Also called', card.variants.join(', ')] as [string, string]] : []),
    ['Playing card', `${insetLabel(card)} (German suits: ${germanInsetLabel(card)})`],
    ['Tendency', POLARITY_WORDS[card.polarity]],
    ['Themes', card.themes.map((t) => THEMES[t]).join(', ')],
    ['As the subject', card.noun],
    ['As the description', card.modifier],
  ];

  return (
    <RoomShell room="lenormand" title={card.name} lede={card.keywords.join(', ')}>
      <div className="space-y-8">
        <p>
          <Link className="text-link" to={BASE}>
            All 36 cards
          </Link>
        </p>
        <div className="len-entry">
          <div className="len-entry-card">
            <CardFace n={card.n} />
          </div>
          <div className="max-w-reading space-y-3">
            <dl className="len-lines">
              {facts.map(([term, value]) => (
                <div key={term}>
                  <dt>{term}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <h2 className="text-2xl">Meaning</h2>
            <p>{card.traditional}</p>
            <p>
              <strong>Modern reading:</strong> {card.modern}
            </p>
            <p>
              <strong>Near the person card:</strong> {card.near}
            </p>
            <p>
              <strong>Far from it:</strong> {card.far}
            </p>
            <h2 className="text-2xl">In context</h2>
            <p>Love: {card.love}</p>
            <p>Work: {card.work}</p>
            <p>Money: {card.money}</p>
            <h2 className="text-2xl">The picture</h2>
            <p>{card.symbolism}</p>
            {card.game && <p>{card.game}</p>}
            {card.schools && (
              <p>
                <strong>Where schools differ:</strong> {card.schools}
              </p>
            )}
            <p className="text-sm">
              In the Symbolism Atlas:{' '}
              {card.symbols.map((s, i) => (
                <span key={s}>
                  {i > 0 && ', '}
                  <Link className="text-link" to={`/atlas/${s}`}>
                    {s}
                  </Link>
                </span>
              ))}
            </p>
          </div>
        </div>

        <section className="space-y-3">
          <h2 className="text-2xl">Read {card.name} with another card</h2>
          <div className="len-controls">
            <label className="block">
              <span className="mb-1 block font-bold">Other card</span>
              <select className="field" value={other} onChange={(e) => setPartner(Number(e.target.value))}>
                {CARDS.filter((c) => c.n !== card.n).map((c) => (
                  <option key={c.n} value={c.n}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" className="field len-swap" aria-pressed={!first} onClick={() => setFirst(!first)}>
              Swap the order
            </button>
          </div>
          <div aria-live="polite">
            <PairSentence pair={first ? readPair(card.n, other) : readPair(other, card.n)} />
          </div>
        </section>

        <section>
          <h2 className="text-2xl">Pairs written for {card.name}</h2>
          <ul className="len-pairlist">
            {curatedFor(card.n).map((p) => (
              <li key={p.pair.join('-')}>
                <strong>
                  {getCard(p.pair[0]).name} {p.ordered ? 'then' : 'and'} {getCard(p.pair[1]).name}.
                </strong>{' '}
                {p.meaning}
              </li>
            ))}
          </ul>
        </section>

        {related.length > 0 && (
          <section>
            <h2 className="text-2xl">Cards on related themes</h2>
            <ul className="flex flex-wrap gap-x-5">
              {related.map((c) => (
                <li key={c.n}>
                  <Link className="text-link inline-block py-2" to={`${BASE}/${c.n}`}>
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <nav aria-label="Neighbouring cards in the deck" className="len-prevnext">
          <Link className="text-link" to={`${BASE}/${previous.n}`}>
            Previous: {previous.name}
          </Link>
          <Link className="text-link" to={`${BASE}/${next.n}`}>
            Next: {next.name}
          </Link>
        </nav>

        <details className="len-note">
          <summary>Sources</summary>
          <SourceList ids={HISTORY_SOURCE_IDS} />
        </details>
      </div>
    </RoomShell>
  );
}

export default function LenormandEncyclopedia() {
  const { entryId } = useParams();
  if (entryId === undefined) return <Index />;
  const n = /^[1-9]\d?$/.test(entryId) ? Number(entryId) : 0;
  if (n < 1 || n > 36) {
    return (
      <RoomShell room="lenormand" title="No such card">
        <p>
          The deck has cards 1 to 36.{' '}
          <Link className="text-link" to={BASE}>
            See them all
          </Link>
          .
        </p>
      </RoomShell>
    );
  }
  return <Entry key={n} card={getCard(n)} />;
}
