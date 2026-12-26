import { useId } from 'react';
import { Link, useSearchParams } from 'react-router';
import { RoomShell } from '../../ui/RoomShell.js';
import { CATEGORIES, TRADITIONS, symbols } from './data/index.js';
import { Plate } from './Plate.js';
import { MOTIFS } from './resolve.js';
import { readFilters, searchSymbols } from './search.js';
import './atlas.css';

export default function AtlasPage() {
  const [params, setParams] = useSearchParams();
  const filters = readFilters(params);
  const found = searchSymbols(filters);
  const filtered = Boolean(filters.q || filters.category || filters.tradition);
  const id = useId();

  function set(key: 'q' | 'category' | 'tradition', value: string) {
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true },
    );
  }

  return (
    <RoomShell
      room="atlas"
      title="Symbolism Atlas"
      lede="One picture, many readings. Each plate sets out what different traditions have made of a symbol, and where they part company."
    >
      <form role="search" className="grid gap-4 sm:grid-cols-[2fr_1fr_1fr]" onSubmit={(e) => e.preventDefault()}>
        <label className="text-sm font-bold" htmlFor={`${id}-q`}>
          Search the atlas
          <input id={`${id}-q`} type="search" className="field mt-1" value={filters.q} placeholder="dove, justice, threshold" onChange={(e) => set('q', e.target.value)} />
        </label>
        <label className="text-sm font-bold">
          Category
          <select className="field mt-1" value={filters.category} onChange={(e) => set('category', e.target.value)}>
            <option value="">All categories</option>
            {Object.entries(CATEGORIES).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        <label className="text-sm font-bold">
          Tradition
          <select className="field mt-1" value={filters.tradition} onChange={(e) => set('tradition', e.target.value)}>
            <option value="">All traditions</option>
            {Object.entries(TRADITIONS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
      </form>
      <p className="mt-4 min-h-6 text-sm text-on-ground-muted" role="status">
        {filtered ? `${found.length} of ${symbols.length} plates` : `${symbols.length} plates`}
      </p>
      {found.length > 0 ? (
        <ul className="atlas-sheet mt-3">
          {found.map((s) => (
            <li key={s.slug}>
              <Link to={`/atlas/${s.slug}`} className="atlas-cell">
                <Plate slug={s.slug} />
                <span className="font-display">{s.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 max-w-reading">
          No plate matches. Try a shorter word or{' '}
          <button type="button" className="text-link min-h-touch font-bold text-accent" onClick={() => setParams({}, { replace: true })}>
            clear the search and filters
          </button>
          .
        </p>
      )}
      <section aria-labelledby={`${id}-motifs`} className="mt-14">
        <h2 id={`${id}-motifs`} className="text-2xl">Motifs without a plate</h2>
        <p className="mt-2 max-w-reading">
          These appear on cards but have no researched article yet. Each page lists where the motif appears and offers no meaning for it.
        </p>
        <ul className="mt-3 flex flex-wrap gap-x-5">
          {MOTIFS.map((slug) => (
            <li key={slug}>
              <Link to={`/atlas/${slug}`} className="text-link inline-flex min-h-touch min-w-touch items-center">{slug}</Link>
            </li>
          ))}
        </ul>
      </section>
      <p className="mt-10">
        <Link to="/sources" className="text-link inline-flex min-h-touch items-center font-bold">Sources and credits</Link>
      </p>
    </RoomShell>
  );
}
