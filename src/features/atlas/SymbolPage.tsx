import { Link, useParams } from 'react-router';
import { getDefinition } from '../../core/definitions.js';
import type { SystemId } from '../../core/types.js';
import { RoomShell } from '../../ui/RoomShell.js';
import { SourceList } from '../../ui/SourceList.js';
import { appearancesOf, type Appearance } from './appearances.js';
import { CATEGORIES, TRADITIONS, type AtlasSymbol } from './data/index.js';
import { entryName } from './entries.js';
import { Plate } from './Plate.js';
import { resolveSymbol } from './resolve.js';
import './atlas.css';

const entryPath = (systemId: SystemId, entryId: string) => `/encyclopedia/${systemId}/${entryId}`;
const EDITORIAL =
  'The opening description, the places and dates, the notes on what a tradition lacks, the disputes and the links to cards are Arcana’s editorial summary. Card and rune readings are modern. Background facts were checked against the pages listed here; most are encyclopedia articles, a starting point and not specialist scholarship.';
const linkClass = 'text-link inline-flex min-h-touch items-center';

function TryOracles({ ids }: { ids: SystemId[] }) {
  if (ids.length === 0) return null;
  return (
    <ul className="mt-3 flex flex-wrap gap-x-6">
      {ids.map((id) => (
        <li key={id}>
          <Link to={`/oracles/${id}`} className={`${linkClass} font-bold text-accent`}>Try {getDefinition(id).name}</Link>
        </li>
      ))}
    </ul>
  );
}

function Appearances({ list }: { list: Appearance[] }) {
  return (
    <ul className="mt-2 flex flex-wrap gap-x-5">
      {list.map((a) => (
        <li key={`${a.systemId}-${a.entryId}`}>
          <Link to={entryPath(a.systemId, a.entryId)} className={linkClass}>
            {a.name}
            {a.systemId === 'lenormand' ? ' (Lenormand)' : ''}
          </Link>
        </li>
      ))}
    </ul>
  );
}

const unique = (ids: SystemId[]) => [...new Set(ids)];

function Entry({ symbol }: { symbol: AtlasSymbol }) {
  const appearances = appearancesOf(symbol.slug);
  const sourceIds = [...new Set([...symbol.sourceIds, ...symbol.views.flatMap((v) => v.sourceIds)])];
  return (
    <RoomShell room="atlas" title={symbol.name} lede={symbol.description}>
      <div className="grid gap-8 md:grid-cols-[20rem_1fr]">
        <figure className="atlas-figure self-start justify-self-center md:justify-self-start">
          <Plate slug={symbol.slug} label={`Line drawing: ${symbol.name}`} />
        </figure>
        <div className="max-w-reading">
          <h2 className="text-2xl">Background</h2>
          <p className="mt-2">{symbol.history}</p>
          <dl className="mt-4 space-y-2 text-sm">
            {symbol.altNames.length > 0 && (
              <div><dt className="inline font-bold">Also called: </dt><dd className="inline">{symbol.altNames.join(', ')}</dd></div>
            )}
            <div><dt className="inline font-bold">Where: </dt><dd className="inline">{symbol.contexts.join(', ')}</dd></div>
            <div><dt className="inline font-bold">When: </dt><dd className="inline">{symbol.period}</dd></div>
            <div><dt className="inline font-bold">Category: </dt><dd className="inline"><Link className="text-link" to={`/atlas?category=${symbol.category}`}>{CATEGORIES[symbol.category]}</Link></dd></div>
          </dl>
        </div>
      </div>

      <section aria-labelledby="readings" className="mt-12">
        <h2 id="readings" className="text-2xl">Side by side</h2>
        {symbol.absent && <p className="mt-2 max-w-reading">{symbol.absent}</p>}
        <ul className="atlas-compare mt-5">
          {symbol.views.map((view) => (
            <li key={view.tradition}>
              <h3 className="text-xl">{TRADITIONS[view.tradition]}</h3>
              <p className="mt-2">{view.text}</p>
              {view.disputed && <p className="mt-2 text-sm"><strong>Disputed: </strong>{view.disputed}</p>}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="entries" className="mt-6 max-w-reading">
        <h2 id="entries" className="text-2xl">In the oracles</h2>
        <ul className="mt-3">
          {symbol.connections.map((c) => (
            <li key={`${c.systemId}-${c.entryId}`} className="border-b border-rule">
              <Link to={entryPath(c.systemId, c.entryId)} className={`${linkClass} gap-1`}>
                <strong>{entryName(c.systemId, c.entryId)}</strong>
              </Link>
              <p className="pb-2 text-sm">{getDefinition(c.systemId).name}: {c.note}</p>
            </li>
          ))}
        </ul>
        {appearances.length > 0 && (
          <details className="mt-4">
            <summary className="min-h-touch cursor-pointer py-2 font-bold">Every card tagged with this symbol ({appearances.length})</summary>
            <Appearances list={appearances} />
          </details>
        )}
        <TryOracles ids={unique(symbol.connections.map((c) => c.systemId))} />
      </section>

      {symbol.related.length > 0 && (
        <section aria-labelledby="related" className="mt-10">
          <h2 id="related" className="text-2xl">Related symbols</h2>
          <ul className="mt-2 flex flex-wrap gap-x-6">
            {symbol.related.map((slug) => (
              <li key={slug}>
                <Link to={`/atlas/${slug}`} className={linkClass}>{resolveSymbol(slug)?.name}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="sources" className="mt-10">
        <h2 id="sources" className="mb-3 text-2xl">Sources</h2>
        <p className="mb-4 max-w-reading">{EDITORIAL}</p>
        <SourceList ids={sourceIds} />
      </section>
      <p className="mt-8"><Link to="/atlas" className={`${linkClass} font-bold`}>All plates</Link></p>
    </RoomShell>
  );
}

export default function SymbolPage() {
  const { symbolId = '' } = useParams();
  const found = resolveSymbol(symbolId);
  if (found?.kind === 'entry') return <Entry key={found.slug} symbol={found.symbol} />;
  if (found) {
    const list = appearancesOf(found.slug);
    return (
      <RoomShell room="atlas" title={found.name} lede="The Atlas has no researched article on this motif, so it offers no meaning for it.">
        <h2 className="text-2xl">Where it appears</h2>
        <Appearances list={list} />
        <TryOracles ids={unique(list.map((a) => a.systemId))} />
        <p className="mt-8"><Link to="/atlas" className={`${linkClass} font-bold`}>All plates</Link></p>
      </RoomShell>
    );
  }
  return (
    <RoomShell room="atlas" title="No such plate" lede="The Atlas has nothing under that name.">
      <Link to="/atlas" className={`${linkClass} font-bold`}>All plates</Link>
    </RoomShell>
  );
}
