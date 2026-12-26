import { Link } from 'react-router';
import { definitions } from '../../core/definitions.js';
import { buttonClass } from '../../ui/Button.js';
import { Doorways } from './Doorways.js';

const SHARED_SYMBOLS = [
  ['Moon', 'XVIII', '32'],
  ['Sun', 'XIX', '31'],
  ['Star', 'XVII', '16'],
  ['Tower', 'XVI', '19'],
] as const;

const KEPT = [
  ['Your question', 'In your own words, if you asked one.'],
  ['What fell', 'Every card, line, stick or stone, in its position.'],
  ['The interpretation', 'If you asked for one, with the conversation if you choose.'],
  ['Your notes', 'What stood out, how it felt, what you meant to do.'],
  ['What happened', 'Added later, including when the reading did not fit.'],
] as const;

function CardBack() {
  return (
    <svg aria-hidden="true" viewBox="0 0 120 200" className="h-56 w-auto -rotate-6 drop-shadow-[0_18px_24px_rgba(0,0,0,0.5)]">
      <rect x="2" y="2" width="116" height="196" rx="9" fill="#1b1740" stroke="#e3c27a" strokeWidth="2" />
      <path d="M16 184V62a44 44 0 0 1 88 0v122z" fill="none" stroke="#e3c27a" strokeWidth="1.2" />
      <path d="M60 66l7 25 25 9-25 9-7 25-7-25-25-9 25-9z" fill="#e3c27a" />
      <circle cx="60" cy="160" r="9" fill="none" stroke="#e3c27a" strokeWidth="1.2" />
    </svg>
  );
}

/** A trick on the table: two court cards and the highest trump. Decorative. */
function Trick() {
  const cards = [
    { turn: -14, x: 34, rank: 'R', mark: '\u2660' },
    { turn: -4, x: 96, rank: 'D', mark: '\u2660' },
    { turn: 7, x: 158, rank: 'XXI', mark: '' },
  ];
  return (
    <svg aria-hidden="true" viewBox="0 0 250 130" className="mx-auto mt-5 w-full max-w-xs">
      {cards.map((c) => (
        <g key={c.x} transform={`rotate(${c.turn} ${c.x + 30} 110)`}>
          <rect x={c.x} y="14" width="58" height="102" rx="5" fill="#f7efd9" stroke="#1d1606" />
          <text x={c.x + 29} y={c.mark ? 40 : 70} textAnchor="middle" fontSize={c.mark ? 18 : 20} fill="#1d1606" fontFamily="Georgia, serif">
            {c.rank}
          </text>
          {c.mark && (
            <text x={c.x + 29} y="86" textAnchor="middle" fontSize="34" fill="#1d1606">
              {c.mark}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}

export default function HomePage() {
  return (
    <div data-room="sanctuary" className="room night">
      <div className="mx-auto w-full max-w-page px-4 pt-8 sm:px-6 lg:pt-10">
        <div className="mb-8 grid gap-5 lg:mb-10 lg:grid-cols-[1.1fr_1fr] lg:items-end lg:gap-12">
          <h1 tabIndex={-1} className="text-4xl sm:text-5xl lg:text-[4.5rem] lg:leading-[1.05]">
            Arcana Mystica
          </h1>
          <div>
            <p className="max-w-reading text-lg">
              Explore the many ways humanity has sought wisdom, guidance and meaning through the symbols and traditions
              of the world.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link to="/oracles" className={buttonClass('primary')}>
                Explore the Oracle Library
              </Link>
              <Link to="/oracles/tarot" className={buttonClass('quiet')}>
                Begin a reading
              </Link>
            </div>
          </div>
        </div>

      </div>

      <div className="mx-auto w-full max-w-[112rem] px-4 sm:px-6 lg:px-3">
        <Doorways />
      </div>

      <div className="mx-auto w-full max-w-page px-4 pb-16 sm:px-6">
        <section aria-labelledby="daily" className="mt-20 flex flex-col-reverse items-center gap-8 sm:flex-row sm:justify-center sm:gap-16">
          <CardBack />
          <div className="max-w-md">
            <h2 id="daily" className="text-3xl">
              Daily Oracle
            </h2>
            <p className="mt-3 text-on-ground-muted">
              One tarot card for the day, with room for a short reflection. Past draws sit on a calendar. There are no
              streaks, and a missed day costs nothing.
            </p>
            <Link to="/daily" className={`${buttonClass('quiet')} mt-5`}>
              Go to the daily draw
            </Link>
          </div>
        </section>

        <div className="mt-20 grid gap-4 lg:grid-cols-[3fr_2fr]">
          <section data-room="atlas" aria-labelledby="atlas" className="rounded-md bg-surface p-6 text-ink sm:p-8">
            <h2 id="atlas" className="font-serif text-2xl">
              Symbolism Atlas
            </h2>
            <p className="mt-3 max-w-reading">
              The same pictures turn up in different traditions and do not always mean the same thing. Follow one symbol
              across them.
            </p>
            <table className="mt-4 w-full border-collapse text-left text-sm">
              <caption className="sr-only">Symbols found in both tarot and Lenormand, with their card numbers</caption>
              <thead>
                <tr className="border-b-2 border-ink">
                  <th scope="col" className="py-1">Symbol</th>
                  <th scope="col" className="py-1">Tarot</th>
                  <th scope="col" className="py-1">Lenormand</th>
                </tr>
              </thead>
              <tbody>
                {SHARED_SYMBOLS.map(([name, tarot, lenormand]) => (
                  <tr key={name} className="border-b border-rule">
                    <th scope="row" className="py-1.5 font-normal">{name}</th>
                    <td>{tarot}</td>
                    <td>{lenormand}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Link to="/atlas" className="text-link mt-4 inline-flex min-h-touch items-center font-bold text-accent">
              Open the Atlas
            </Link>
          </section>

          <section data-room="games" aria-labelledby="game" className="flex flex-col rounded-md border-[10px] border-[#3b2a18] bg-ground p-6 text-on-ground sm:p-8">
            <h2 id="game" className="font-serif text-2xl">
              Tarot was a game first
            </h2>
            <p className="mt-3 text-on-ground-muted">
              The cards were made for trick-taking centuries before anyone told fortunes with them. Read how that changed,
              then play a hand.
            </p>
            <Trick />
            <div className="mt-auto flex flex-wrap gap-x-6 pt-4">
              <Link to="/learn/history" className="text-link inline-flex min-h-touch items-center font-bold">
                Read the history
              </Link>
              <Link to="/learn/tarocchi" className="text-link inline-flex min-h-touch items-center font-bold">
                Play tarocchi
              </Link>
            </div>
          </section>
        </div>

        <section aria-labelledby="grimoire" className="mt-20 grid gap-8 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 id="grimoire" className="text-3xl">
              My Grimoire
            </h2>
            <p className="mt-3 max-w-reading text-on-ground-muted">
              A private record of your readings. It stays in this browser: there is no account, and you can export or
              erase it whenever you like.
            </p>
            <Link to="/grimoire" className={`${buttonClass('quiet')} mt-5`}>
              Open My Grimoire
            </Link>
          </div>
          <dl className="panel divide-y divide-rule px-5">
            {KEPT.map(([term, text]) => (
              <div key={term} className="grid gap-1 py-3 sm:grid-cols-[11rem_1fr] sm:gap-4">
                <dt className="font-serif font-bold">{term}</dt>
                <dd className="text-muted">{text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="traditions" className="mt-20 border-t border-rule pt-10">
          <h2 id="traditions" className="text-2xl">
            Seven traditions, each on its own terms
          </h2>
          <p className="mt-3 max-w-reading text-on-ground-muted">
            These practices grew up apart, in different places and for different purposes. Arcana does not treat them as
            versions of one system: each keeps its own vocabulary, method and history, and each says what is old and what
            is a modern reading.
          </p>
          <ul className="mt-6 grid gap-x-12 gap-y-4 md:grid-cols-2">
            {definitions.map((d) => (
              <li key={d.id}>
                <Link to={`/encyclopedia/${d.id}`} className="text-link inline-flex min-h-touch items-center font-serif font-bold">
                  {d.name}
                </Link>
                <p className="text-sm text-on-ground-muted">{d.period}.</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
