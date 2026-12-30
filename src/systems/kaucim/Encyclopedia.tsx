import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { RoomShell } from '../../ui/RoomShell.js';
import { SegmentedControl } from '../../ui/SegmentedControl.js';
import { SourceList } from '../../ui/SourceList.js';
import { collections, educational, guandi } from './data.js';
import { CUSTOMS_NOTE, OUTCOMES } from './jiaobei.js';
import { LotMeaning, LotPaper } from './LotPaper.js';
import { sources } from './sources.js';
import type { Collection, Lot } from './types.js';
import './styles.css';

const BASE = '/encyclopedia/kaucim';
const EDU = 'edu-';

const pathTo = (collection: Collection, lot: Lot): string =>
  `${BASE}/${collection.id === educational.id ? EDU : ''}${lot.number}`;

function resolve(entryId: string): { collection: Collection; lot: Lot } | undefined {
  const isEducational = entryId.startsWith(EDU);
  const collection = isEducational ? educational : guandi;
  const number = isEducational ? entryId.slice(EDU.length) : entryId;
  const lot = collection.lots.find((l) => String(l.number) === number);
  return lot && { collection, lot };
}

function LotLink({ collection, lot }: { collection: Collection; lot: Lot }) {
  return (
    <Link to={pathTo(collection, lot)} className="kc-index-link">
      <span>{lot.number}</span>
      <span lang="zh-Hant">{lot.grade}</span>
      <span lang={collection.language}>{collection.kind === 'documented' ? lot.verse[0] : lot.title}</span>
    </Link>
  );
}

function Entry({ collection, lot }: { collection: Collection; lot: Lot }) {
  const { lots } = collection;
  const previous = lots[(lot.number - 2 + lots.length) % lots.length] as Lot;
  const next = lots[lot.number % lots.length] as Lot;
  const related = lots.filter((l) => l.grade === lot.grade && l !== lot).slice(0, 4);
  return (
    <RoomShell room="kaucim" title={`${collection.name}: lot ${lot.number}`}>
      <div className="kc-room">
        <div className="kc-reading">
          <LotPaper key={`${collection.id}-${lot.number}`} collection={collection} lot={lot} />
          <LotMeaning collection={collection} lot={lot} />
        </div>
        <nav aria-label="Neighbouring lots" className="flex flex-wrap justify-center gap-x-8 gap-y-2">
          <Link className="text-link min-h-touch py-2" to={pathTo(collection, previous)}>
            Previous: lot {previous.number}
          </Link>
          <Link className="text-link min-h-touch py-2" to={BASE}>
            All lots
          </Link>
          <Link className="text-link min-h-touch py-2" to={pathTo(collection, next)}>
            Next: lot {next.number}
          </Link>
        </nav>
        {related.length > 0 && (
          <section aria-labelledby="kc-related" className="kc-about">
            <h2 id="kc-related">
              Other <span lang="zh-Hant">{lot.grade}</span> lots
            </h2>
            <ul className="kc-index">
              {related.map((l) => (
                <li key={l.number}>
                  <LotLink collection={collection} lot={l} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </RoomShell>
  );
}

const PROVENANCE_LABELS: [keyof Collection['provenance'], string][] = [
  ['origin', 'Where from'],
  ['sourceText', 'Source text'],
  ['translation', 'Translation'],
  ['licence', 'Permission'],
  ['context', 'Historical context'],
  ['notes', 'Limits'],
];

function Index() {
  const [collectionId, setCollectionId] = useState(guandi.id);
  const [query, setQuery] = useState('');
  const [grade, setGrade] = useState('all');
  const collection = collections.find((c) => c.id === collectionId) ?? guandi;
  const needle = query.trim().toLowerCase();
  const grades = [...new Set(collection.lots.map((l) => l.grade))];
  const shown = collection.lots.filter(
    (l) =>
      (grade === 'all' || l.grade === grade) &&
      (!needle ||
        [String(l.number), l.title, l.titleEnglish, ...l.verse, ...(l.translation ?? []), l.explanation]
          .join(' ')
          .toLowerCase()
          .includes(needle)),
  );

  return (
    <RoomShell room="kaucim" title="The sticks" lede="Two sets are kept here, and each says where its words come from.">
      <div className="kc-room">
        <section aria-label="Find a lot" className="kc-finder">
          <SegmentedControl
            label="Collection"
            value={collectionId}
            onChange={(id) => {
              setCollectionId(id);
              setGrade('all');
            }}
            options={collections.map((c) => ({ value: c.id, label: c.name }))}
          />
          <dl className="kc-provenance">
            <div>
              <dt>Number of sticks</dt>
              <dd>{collection.lots.length}</dd>
            </div>
            {PROVENANCE_LABELS.map(([key, label]) => (
              <div key={key}>
                <dt>{label}</dt>
                <dd>{collection.provenance[key]}</dd>
              </div>
            ))}
          </dl>
          <label className="block font-bold" htmlFor="kc-search">
            Search the lots
          </label>
          <input id="kc-search" type="search" className="field" value={query} onChange={(e) => setQuery(e.target.value)} />
          <SegmentedControl
            label="Grade"
            value={grade}
            onChange={setGrade}
            options={[{ value: 'all', label: 'All' }, ...grades.map((g) => ({ value: g, label: g }))]}
          />
          <p role="status">
            {shown.length === 0 ? 'No lot matches. Try another word or choose All.' : `${shown.length} of ${collection.lots.length} lots`}
          </p>
          <ul className="kc-index">
            {shown.map((l) => (
              <li key={l.number}>
                <LotLink collection={collection} lot={l} />
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="kc-history" className="kc-about">
          <h2 id="kc-history">History and variety</h2>
          <p>
            In kau cim (求籤, “asking for a lot”) a worshipper puts a question to a deity, shakes a cylinder of numbered
            bamboo sticks until one falls, and reads the poem that carries its number. There is no universal set:
            temples and deities differ in their poems, their number of lots and their customs.
          </p>
          <h3>Sets you may meet</h3>
          <ul>
            <li>Guanyin hundred lots (觀音靈籤), widely used. Not reproduced here, as no text could be verified for us.</li>
            <li>Wong Tai Sin hundred lots, associated with the well-known temple in Hong Kong. Not reproduced here.</li>
            <li>Guan Di hundred lots (關聖帝君靈籤), included above from a public-domain source.</li>
            <li>
              Mazu sixty lots (六十甲子籤), arranged by the sixty-part calendar cycle. Not reproduced here, as no text
              could be verified for us.
            </li>
            <li>
              A set of 78 sticks, sold in the United States from 1915 as “Chi Chi” fortune sticks. One documented
              variant, not a standard.
            </li>
          </ul>
          <h3>In Singapore</h3>
          <p>
            Thian Hock Keng in Telok Ayer Street is one of the island’s oldest Hokkien temples; its image of Mazu was
            brought from China and enshrined in 1840. The Kwan Im Thong Hood Cho Temple on Waterloo Street, a Guanyin
            temple dating from 1884, draws many worshippers. Their own lot texts are not reproduced or imitated here.
          </p>
          <h3>
            Moon blocks <span lang="zh-Hant">筊杯</span>
          </h3>
          <table className="kc-table">
            <caption>Ideal blocks, each side equally likely</caption>
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Faces</th>
                <th scope="col">Read as</th>
                <th scope="col">Chance</th>
              </tr>
            </thead>
            <tbody>
              {Object.values(OUTCOMES).map((o) => (
                <tr key={o.chinese}>
                  <th scope="row" lang="zh-Hant">
                    {o.chinese}
                  </th>
                  <td>{o.faces}</td>
                  <td>{o.meaning}</td>
                  <td>{o.chance}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>{CUSTOMS_NOTE}</p>
          <h3>Sources</h3>
          <SourceList ids={[...sources.map((s) => s.id), 'core-strickmann-oracle']} />
        </section>
      </div>
    </RoomShell>
  );
}

export default function KauCimEncyclopedia() {
  const { entryId } = useParams();
  if (entryId === undefined) return <Index />;
  const found = resolve(entryId);
  if (found) return <Entry {...found} />;
  return (
    <RoomShell room="kaucim" title="No such lot">
      <Link className="text-link" to={BASE}>
        See all lots
      </Link>
    </RoomShell>
  );
}
