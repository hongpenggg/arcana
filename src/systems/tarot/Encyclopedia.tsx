import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import type { TarotDeckId } from '../../core/types.js';
import { ClassificationNote } from '../../ui/ClassificationNote.js';
import { RoomShell } from '../../ui/RoomShell.js';
import { SegmentedControl } from '../../ui/SegmentedControl.js';
import { SourceList } from '../../ui/SourceList.js';
import { cardArt, creditLine, offeredDeckIds } from './art.js';
import { CardFace } from './CardFace.js';
import { allCardIds, cards, getCard, SUITS } from './data.js';
import { OTHER_DECKS } from './decksInfo.js';
import { decks, deckIds, isDeckId } from './decks/index.js';
import { entryPath } from './paths.js';
import { sources } from './sources.js';
import type { Suit, TarotCard } from './types.js';
import { WaiteQuote } from './WaiteQuote.js';
import './styles.css';

const JOURNEY_INTRO =
  '“The Fool’s Journey” is a modern teaching device: it reads the trumps in order as one traveller’s lessons. It is a memory aid, not the meaning the trumps had for the people who first played with them.';

function useDeck(): [TarotDeckId, (id: TarotDeckId) => void] {
  const [params, setParams] = useSearchParams();
  const asked = params.get('deck');
  const set = (id: TarotDeckId) => {
    const next = new URLSearchParams(params);
    next.set('deck', id);
    setParams(next, { replace: true });
  };
  return [isDeckId(asked) && offeredDeckIds().includes(asked) ? asked : 'rws', set];
}

function DeckSwitch({ deckId, onChange }: { deckId: TarotDeckId; onChange: (id: TarotDeckId) => void }) {
  const offered = offeredDeckIds();
  if (offered.length < 2) return null;
  return (
    <SegmentedControl label="Deck" options={offered.map((id) => ({ value: id, label: decks[id].name }))} value={deckId} onChange={onChange} />
  );
}

/**
 * A tile's picture, mounted once it is nearly on screen. The browser's own lazy loading starts far enough ahead to
 * fetch dozens of cards at once. The box keeps its size meanwhile.
 */
function WhenNear({ children }: { children: ReactNode }) {
  const box = useRef<HTMLSpanElement>(null);
  const [near, setNear] = useState(() => typeof IntersectionObserver === 'undefined');
  useEffect(() => {
    if (near || !box.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setNear(true);
      },
      { rootMargin: '200px' },
    );
    observer.observe(box.current);
    return () => observer.disconnect();
  }, [near]);
  return (
    <span ref={box} className="tarot-tile-art" aria-hidden="true">
      {near && children}
    </span>
  );
}

type Group = 'all' | 'major' | 'minor';

function Index() {
  const [deckId, setDeck] = useDeck();
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<Group>('all');
  const [suit, setSuit] = useState<Suit | 'any'>('any');
  const [theme, setTheme] = useState<'upright' | 'reversed'>('upright');
  const deck = decks[deckId];
  const needle = query.trim().toLowerCase();

  const found = cards.filter((card) => {
    if (group !== 'all' && card.arcana !== group) return false;
    if (suit !== 'any' && card.suit !== suit) return false;
    if (!needle) return true;
    const shown = deck.card(card.id)!;
    return [shown.title, card.name, ...shown.keywords[theme]].some((s) => s.toLowerCase().includes(needle));
  });

  return (
    <RoomShell room="tarot" title="The cards" lede="All 78 cards, with their pictures, meanings and history.">
      <div className="space-y-6">
        <search className="space-y-4">
          <label className="block max-w-reading">
            <span className="mb-1 block font-bold">Search by name or keyword</span>
            <input type="search" className="field" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
          <SegmentedControl<Group>
            label="Show"
            value={group}
            onChange={(g) => {
              setGroup(g);
              if (g === 'major') setSuit('any');
            }}
            options={[
              { value: 'all', label: 'All cards' },
              { value: 'major', label: 'Major Arcana' },
              { value: 'minor', label: 'Minor Arcana' },
            ]}
          />
          <SegmentedControl<Suit | 'any'>
            label="Suit"
            value={suit}
            onChange={setSuit}
            options={[
              { value: 'any', label: 'Any suit' },
              ...SUITS.map((s) => ({ value: s, label: deck.suitNames[s], disabled: group === 'major' })),
            ]}
          />
          <SegmentedControl<'upright' | 'reversed'>
            label="Themes"
            value={theme}
            onChange={setTheme}
            options={[
              { value: 'upright', label: 'Upright' },
              { value: 'reversed', label: 'Reversed' },
            ]}
          />
          <DeckSwitch deckId={deckId} onChange={setDeck} />
        </search>

        <p role="status">{found.length === 1 ? '1 card' : `${found.length} cards`}</p>
        {found.length === 0 ? (
          <p>No card matches. Try a shorter word, or widen the filters.</p>
        ) : (
          <ul className="tarot-grid">
            {found.map((card) => {
              const shown = deck.card(card.id)!;
              return (
                <li key={card.id}>
                  <Link to={entryPath(deckId, card.id)} className="tarot-tile">
                    <WhenNear>
                      <CardFace deckId={deckId} cardId={card.id} grid />
                    </WhenNear>
                    <span className="block font-bold">{shown.title}</span>
                    <span className="block text-xs text-on-ground-muted">{shown.keywords[theme].join(', ')}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}

        <section aria-labelledby="tarot-journey" className="space-y-3">
          <h2 id="tarot-journey" className="text-2xl">
            The Fool’s Journey
          </h2>
          <p className="max-w-reading">{JOURNEY_INTRO}</p>
          <details>
            <summary className="tarot-summary">Read the twenty-two steps</summary>
            <ol className="mt-2 max-w-reading space-y-2">
              {cards
                .filter((c) => c.arcana === 'major')
                .map((c) => (
                  <li key={c.id}>
                    <Link className="text-link font-bold" to={entryPath('rws', c.id)}>
                      {c.name}
                    </Link>
                    . {c.journey}
                  </li>
                ))}
            </ol>
          </details>
        </section>

        <section aria-labelledby="tarot-decks" className="space-y-4">
          <h2 id="tarot-decks" className="text-2xl">
            The decks
          </h2>
          {deckIds.map((id) => (
            <article key={id} className="panel max-w-reading p-4">
              <h3 className="text-lg">
                {decks[id].name}
                {offeredDeckIds().includes(id) ? '' : ', not offered for readings'}
              </h3>
              <p className="mt-2">{decks[id].history}</p>
              <p className="mt-2">{decks[id].structure}</p>
              <p className="mt-2 text-muted">{decks[id].convention}</p>
            </article>
          ))}
          {OTHER_DECKS.map((d) => (
            <article key={d.name} className="panel max-w-reading p-4">
              <h3 className="text-lg">{d.name}, not offered for readings</h3>
              <p className="mt-2">{d.text}</p>
            </article>
          ))}
        </section>
        <ClassificationNote systemId="tarot" />
        <section aria-labelledby="tarot-sources">
          <h2 id="tarot-sources" className="mb-2 text-2xl">
            Sources
          </h2>
          <SourceList ids={sources.map((s) => s.id)} />
        </section>
      </div>
    </RoomShell>
  );
}

function Detail({ card }: { card: TarotCard }) {
  const [deckId, setDeck] = useDeck();
  const deck = decks[deckId];
  const shown = deck.card(card.id)!;
  const at = allCardIds.indexOf(card.id);
  const near = (step: number) => deck.card(allCardIds[(at + step + 78) % 78]!)!;
  const art = cardArt(deckId, card.id);
  const facts: [string, string | undefined][] = [
    ['Numeral', shown.numeral || undefined],
    ['Group', card.suit ? `Minor Arcana, ${deck.suitNames[card.suit]}` : 'Major Arcana'],
    ['Element (Golden Dawn)', card.element],
    ['Astrology (Golden Dawn)', card.astrology],
    ['Number', deckId === 'rws' ? card.numerology : undefined],
  ];
  return (
    <RoomShell room="tarot" title={shown.title} lede={`${deck.name} deck`}>
      <div className="space-y-6">
        <p>
          <Link className="text-link inline-flex min-h-touch items-center" to={`/encyclopedia/tarot?deck=${deckId}`}>
            All cards
          </Link>
        </p>
        <DeckSwitch deckId={deckId} onChange={setDeck} />
        <div className="tarot-detail">
          <figure className="tarot-detail-art">
            <CardFace deckId={deckId} cardId={card.id} eager large />
            <figcaption className="mt-2 text-xs text-on-ground-muted">
              {art ? (
                <>
                  {creditLine(art)}{' '}
                  <a className="text-link" href={art.sourceUrl} target="_blank" rel="noreferrer noopener">
                    Source file
                  </a>
                </>
              ) : (
                'No picture of this card is available yet.'
              )}
            </figcaption>
          </figure>
          <div className="max-w-reading space-y-5">
            <section>
              <h2 className="text-xl">Upright</h2>
              <p className="tarot-gold text-sm">{shown.keywords.upright.join(', ')}</p>
              <p>{shown.upright}</p>
              {deckId === 'rws' && <WaiteQuote cardId={card.id} reversed={false} />}
            </section>
            <section>
              <h2 className="text-xl">Reversed</h2>
              <p className="tarot-gold text-sm">{shown.keywords.reversed.join(', ')}</p>
              <p>{shown.reversed}</p>
              {deckId === 'rws' && <WaiteQuote cardId={card.id} reversed />}
            </section>
            <section>
              <h2 className="text-xl">The picture</h2>
              <p>{shown.visual}</p>
              <p className="mt-2">{shown.symbolism}</p>
              <p className="mt-2">{shown.note}</p>
            </section>
            {card.journey && deckId === 'rws' && (
              <section>
                <h2 className="text-xl">In the Fool’s Journey</h2>
                <p>{card.journey}</p>
                <p className="mt-2 text-sm text-on-ground-muted">{JOURNEY_INTRO}</p>
              </section>
            )}
            <section>
              <h2 className="text-xl">Correspondences</h2>
              <dl className="tarot-facts">
                {facts
                  .filter(([, value]) => value)
                  .map(([term, value]) => (
                    <div key={term}>
                      <dt className="font-bold">{term}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
              </dl>
              <p className="mt-2 text-sm text-on-ground-muted">
                Element and astrology follow the Hermetic Order of the Golden Dawn. Other schools assign them differently.
              </p>
            </section>
            <section>
              <h2 className="text-xl">Related cards</h2>
              <ul className="tarot-links">
                {card.related.map((id) => (
                  <li key={id}>
                    <Link to={entryPath(deckId, id)}>{deck.card(id)!.title}</Link>
                  </li>
                ))}
              </ul>
            </section>
            {deckId === 'rws' && (
              <section>
                <h2 className="text-xl">Symbols in the Atlas</h2>
                <ul className="tarot-links">
                  {card.atlas.map((slug) => (
                    <li key={slug}>
                      <Link to={`/atlas/${slug}`}>{slug.replace(/-/g, ' ')}</Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <section>
              <h2 className="text-xl">Sources</h2>
              <SourceList ids={deck.sourceIds} />
            </section>
          </div>
        </div>
        <nav aria-label="Previous and next card" className="flex flex-wrap justify-between gap-3">
          <Link className="text-link inline-flex min-h-touch items-center" to={entryPath(deckId, near(-1).id)}>
            Previous: {near(-1).title}
          </Link>
          <Link className="text-link inline-flex min-h-touch items-center" to={entryPath(deckId, near(1).id)}>
            Next: {near(1).title}
          </Link>
        </nav>
      </div>
    </RoomShell>
  );
}

export default function TarotEncyclopedia() {
  const { entryId } = useParams();
  if (!entryId) return <Index />;
  const card = getCard(entryId);
  if (card) return <Detail key={card.id} card={card} />;
  return (
    <RoomShell room="tarot" title="Card not found">
      <p>
        <Link className="text-link" to="/encyclopedia/tarot">
          See all 78 cards
        </Link>
      </p>
    </RoomShell>
  );
}
