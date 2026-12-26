import { Link } from 'react-router';
import { definitions } from '../../core/definitions.js';
import { atlasSources, coreSources, historySources, sourcesForSystem } from '../../core/sources.js';
import type { SourceRecord } from '../../core/types.js';
import { RoomShell } from '../../ui/RoomShell.js';
import { SourceList } from '../../ui/SourceList.js';

/** Each record is listed once, under the first group that relies on it. */
function groups(): { id: string; title: string; records: SourceRecord[] }[] {
  const seen = new Set<string>();
  const raw = [
    ...definitions.map((d) => ({
      id: d.id as string,
      title: d.name,
      records: [...coreSources.filter((s) => d.sourceIds.includes(s.id)), ...sourcesForSystem(d.id)],
    })),
    { id: 'history', title: 'History of tarot and tarocchi', records: historySources },
    { id: 'atlas', title: 'Symbolism Atlas', records: atlasSources },
  ];
  return raw.map((group) => ({
    ...group,
    records: group.records.filter((r) => !seen.has(r.id) && seen.add(r.id)),
  }));
}

export default function SourcesPage() {
  const list = groups().filter((g) => g.records.length > 0);
  return (
    <RoomShell
      room="sanctuary"
      title="Sources and credits"
      lede="What each part of Arcana relies on. Text marked Arcana editorial was written for this app and is not a historical authority."
    >
      <nav aria-label="Source groups">
        <ul className="flex flex-wrap gap-x-5">
          {[...list, { id: 'artwork', title: 'Artwork' }].map((g) => (
            <li key={g.id}>
              <a href={`#source-${g.id}`} className="text-link inline-flex min-h-touch items-center">{g.title}</a>
            </li>
          ))}
        </ul>
      </nav>
      {list.map((g) => (
        <section key={g.id} aria-labelledby={`source-${g.id}`} className="mt-10">
          <h2 id={`source-${g.id}`} className="mb-4 text-2xl">{g.title}</h2>
          <SourceList ids={g.records.map((r) => r.id)} />
        </section>
      ))}
      <section aria-labelledby="source-artwork" className="mt-10 max-w-reading">
        <h2 id="source-artwork" className="text-2xl">Artwork</h2>
        <p className="mt-3">
          Each tarot card picture is credited on that card’s page in the{' '}
          <Link to="/encyclopedia/tarot" className="text-link">tarot encyclopedia</Link>.
        </p>
        <p className="mt-3">
          The Symbolism Atlas plates are original line drawings made for Arcana. See the <Link to="/atlas" className="text-link">Atlas</Link>.
        </p>
      </section>
    </RoomShell>
  );
}
