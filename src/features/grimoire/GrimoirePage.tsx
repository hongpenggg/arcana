import { useCallback, useEffect, useId, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { definitions } from '../../core/definitions.js';
import type { GrimoireEntry, SystemId } from '../../core/types.js';
import { listEntries, type EntryFilter } from '../../storage/entries.js';
import { toStorageError } from '../../storage/errors.js';
import { buttonClass, Button } from '../../ui/Button.js';
import { Loading } from '../../ui/Loading.js';
import { RoomShell } from '../../ui/RoomShell.js';
import { DataTools } from './DataTools.js';
import { FIT_LABELS, systemName, titleOf } from './format.js';
import { useSummaries } from './summaries.js';

type Kind = '' | 'daily' | 'crossroads';
interface Filters {
  query: string;
  systemId: '' | SystemId;
  tag: string;
  kind: Kind;
  from: string;
  to: string;
}
const NONE: Filters = { query: '', systemId: '', tag: '', kind: '', from: '', to: '' };

const monthOf = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });

function Tally({ entries }: { entries: GrimoireEntry[] }) {
  const counts = { fitted: 0, partly: 0, 'did-not-fit': 0 };
  for (const e of entries) if (e.reflection.fit) counts[e.reflection.fit] += 1;
  const total = counts.fitted + counts.partly + counts['did-not-fit'];
  if (total === 0) return null;
  return (
    <p className="mt-6 max-w-reading text-sm text-on-ground-muted">
      Looking back so far: {counts.fitted} fitted, {counts.partly} partly and {counts['did-not-fit']} did not fit. A miss is
      as worth noting as a hit.
    </p>
  );
}

export default function GrimoirePage() {
  const id = useId();
  const [all, setAll] = useState<GrimoireEntry[]>();
  const [error, setError] = useState<string>();
  const [params, setParams] = useSearchParams();
  const asked = params.get('kind');
  const [filters, setFilters] = useState<Filters>(() => ({
    ...NONE,
    kind: asked === 'crossroads' || asked === 'daily' ? asked : '',
  }));
  // Phones only: the filters fold away so that entries are on the first screen.
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState<GrimoireEntry[]>([]);
  const summaries = useSummaries(all);

  const load = useCallback(() => {
    listEntries().then(
      (entries) => {
        setAll(entries);
        setError(undefined);
      },
      (e: unknown) => setError(toStorageError(e).message),
    );
  }, []);
  useEffect(load, [load]);

  const tags = useMemo(() => [...new Set((all ?? []).flatMap((e) => e.tags))].sort(), [all]);

  useEffect(() => {
    if (!all) return;
    let live = true;
    const filter: EntryFilter = {
      query: filters.query,
      systemId: filters.systemId || undefined,
      tag: filters.tag || undefined,
      kind: filters.kind === 'crossroads' ? 'crossroads' : undefined,
      from: filters.from || undefined,
      to: filters.to || undefined,
      extraText: (e) =>
        [titleOf(e), ...(summaries.get(e.id) ?? []).map((s) => (s ? `${s.headline} ${s.searchText}` : ''))].join(' '),
    };
    listEntries(filter).then(
      (found) =>
        live && setShown(filters.kind === 'daily' ? found.filter((e) => e.kind === 'reading' && e.dailyDate) : found),
      (e: unknown) => live && setError(toStorageError(e).message),
    );
    return () => {
      live = false;
    };
  }, [all, filters, summaries]);

  const set = <K extends keyof Filters>(key: K, value: Filters[K]) => setFilters((f) => ({ ...f, [key]: value }));
  const filtered = Object.values(filters).some(Boolean);
  const narrowing = Object.entries(filters).filter(([key, value]) => key !== 'query' && value).length;
  const clear = () => {
    setFilters(NONE);
    if (asked) setParams({}, { replace: true });
  };

  const months: [string, GrimoireEntry[]][] = [];
  for (const e of shown) {
    const month = monthOf(e.createdAt);
    const last = months[months.length - 1];
    if (last?.[0] === month) last[1].push(e);
    else months.push([month, [e]]);
  }

  return (
    <RoomShell room="sanctuary" title="My Grimoire" lede="The readings you chose to keep, newest first.">
      {error && (
        <div role="alert" className="panel max-w-reading p-4">
          <p className="font-bold">{error}</p>
          <p className="mt-1">You can still take readings, but they cannot be kept until saving works.</p>
          <Button variant="quiet" className="mt-3" onClick={load}>
            Try again
          </Button>
        </div>
      )}
      {!all && !error && <Loading label="Opening your Grimoire" />}

      {all && all.length === 0 && (
        <div className="max-w-reading border-y border-rule py-10">
          <h2 className="text-2xl">The first page is blank</h2>
          <p className="mt-2">
            Take a reading, then choose Save to Grimoire. It will wait here with room for your notes and, later, for what
            actually happened.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link to="/daily" className={buttonClass('primary')}>
              Draw today's card
            </Link>
            <Link to="/oracles" className={buttonClass('quiet')}>
              Choose an oracle
            </Link>
          </div>
        </div>
      )}

      {all && all.length > 0 && (
        <>
          <form role="search" aria-label="Find entries" onSubmit={(e) => e.preventDefault()}>
            <label htmlFor={`${id}-q`} className="block font-bold">
              Search
            </label>
            <input
              id={`${id}-q`}
              type="search"
              className="field mt-1 max-w-reading"
              placeholder="A card, a word from your question or notes"
              value={filters.query}
              onChange={(e) => set('query', e.target.value)}
            />
            <Button
              variant="quiet"
              className="mt-3 sm:hidden"
              aria-expanded={open}
              aria-controls={`${id}-filters`}
              onClick={() => setOpen(!open)}
            >
              {narrowing > 0 ? `Filter (${narrowing} on)` : 'Filter'}
            </Button>
            <div
              id={`${id}-filters`}
              className={`mt-3 grid-cols-2 gap-3 sm:grid sm:grid-cols-3 lg:grid-cols-5 ${open ? 'grid' : 'hidden'}`}
            >
              <label className="text-sm font-bold">
                Oracle
                <select className="field mt-1" value={filters.systemId} onChange={(e) => set('systemId', e.target.value as Filters['systemId'])}>
                  <option value="">All oracles</option>
                  {definitions.map((d) => (
                    <option key={d.id} value={d.id}>
                      {systemName(d.id)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-sm font-bold">
                Kind
                <select className="field mt-1" value={filters.kind} onChange={(e) => set('kind', e.target.value as Kind)}>
                  <option value="">All readings</option>
                  <option value="daily">Daily draws</option>
                  <option value="crossroads">Crossroads</option>
                </select>
              </label>
              <label className="text-sm font-bold">
                Tag
                <select className="field mt-1" value={filters.tag} onChange={(e) => set('tag', e.target.value)}>
                  <option value="">Any tag</option>
                  {tags.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
              <label className="min-w-0 text-sm font-bold">
                From date
                <input type="date" className="field mt-1 min-w-0" value={filters.from} onChange={(e) => set('from', e.target.value)} />
              </label>
              <label className="min-w-0 text-sm font-bold">
                To date
                <input type="date" className="field mt-1 min-w-0" value={filters.to} onChange={(e) => set('to', e.target.value)} />
              </label>
            </div>
          </form>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <p role="status" className="text-sm text-on-ground-muted">
              {filtered ? `${shown.length} of ${all.length} entries` : `${all.length} ${all.length === 1 ? 'entry' : 'entries'}`}
            </p>
            {filtered && (
              <Button variant="quiet" onClick={clear}>
                Clear filters
              </Button>
            )}
          </div>
          <Tally entries={all} />

          {shown.length === 0 && filtered && <p className="mt-6">Nothing matches. Try fewer words or clear the filters.</p>}
          {months.map(([month, entries]) => (
            <section key={month} className="mt-8" aria-label={month}>
              <h2 className="text-xl">{month}</h2>
              <ul className="mt-2 border-t border-rule">
                {entries.map((e) => (
                  <li key={e.id} className="border-b border-rule">
                    <Link to={`/grimoire/${e.id}`} className="group grid grid-cols-[3.5rem_1fr] gap-x-4 py-4 sm:grid-cols-[5rem_1fr]">
                      <span className="text-right font-display text-3xl leading-none text-gold">
                        {new Date(e.createdAt).getDate()}
                        <span className="sr-only"> {month}</span>
                      </span>
                      <span className="min-w-0 [overflow-wrap:anywhere]">
                        <span className="block font-bold group-hover:underline">{titleOf(e)}</span>
                        {(summaries.get(e.id) ?? []).map(
                          (s, i) =>
                            s && (
                              <span key={i} className="block">
                                {s.headline}
                              </span>
                            ),
                        )}
                        {e.question && <span className="mt-1 line-clamp-2 block text-on-ground-muted">{e.question}</span>}
                        {(e.tags.length > 0 || e.reflection.fit) && (
                          <span className="mt-1 flex flex-wrap gap-x-3 text-sm text-on-ground-muted">
                            {e.reflection.fit && <span>{FIT_LABELS[e.reflection.fit]}</span>}
                            {e.tags.map((t) => (
                              <span key={t}>#{t}</span>
                            ))}
                          </span>
                        )}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </>
      )}
      {all && <DataTools count={all.length} onChange={load} />}
    </RoomShell>
  );
}
