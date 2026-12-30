import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { RoomShell, SourceList } from '../../ui/index.js';
import { AETT_NAMES, NOT_REVERSIBLE, runeById, RUNES, type Rune } from './data.js';
import { RunesHistory } from './history.js';
import { Layers, ModernReading } from './ResultView.js';
import { RUNE_SOURCE_IDS } from './sources.js';
import { Carving, Stave } from './Stave.js';
import './styles.css';

const path = (rune: Rune) => `/encyclopedia/runes/${rune.id}`;

function Index() {
  const [text, setText] = useState('');
  const [aett, setAett] = useState('');
  const needle = text.trim().toLowerCase().replace('*', '');
  const shown = RUNES.filter(
    (r) =>
      (!aett || r.aett === Number(aett)) &&
      (!needle || [r.id, r.name, r.meaning, r.glyph, r.modern.keywords, r.oldEnglish.name].join(' ').toLowerCase().includes(needle)),
  );
  return (
    <RoomShell room="runes" title="The 24 runes" lede="In the order of the row, in its three groups of eight.">
      <div className="space-y-8">
        <form className="rn-filters" role="search" onSubmit={(e) => e.preventDefault()}>
          <label>
            <span className="font-bold">Search</span>
            <input className="field" type="search" maxLength={60} value={text} onChange={(e) => setText(e.target.value)} />
          </label>
          <label>
            <span className="font-bold">Group</span>
            <select className="field" value={aett} onChange={(e) => setAett(e.target.value)}>
              <option value="">All three</option>
              {AETT_NAMES.map((name, i) => (
                <option key={name} value={i + 1}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        </form>
        <p role="status">{shown.length === 0 ? 'No rune matches. Clear the search or choose all groups.' : `${shown.length} of 24 runes.`}</p>
        {AETT_NAMES.map((name, i) => {
          const group = shown.filter((r) => r.aett === i + 1);
          if (!group.length) return null;
          return (
            <section key={name} aria-label={name}>
              <h2 className="text-2xl">{name}</h2>
              <ul className="rn-row">
                {group.map((r) => (
                  <li key={r.id}>
                    <Link to={path(r)}>
                      <span className="rn-stave">
                        <Carving rune={r} />
                      </span>
                      <span className="rn-proto">{r.name}</span>
                      <span className="text-xs">{r.meaning}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
        <RunesHistory />
      </div>
    </RoomShell>
  );
}

function Entry({ rune }: { rune: Rune }) {
  const at = RUNES.indexOf(rune);
  const previous = RUNES[(at + 23) % 24]!;
  const next = RUNES[(at + 1) % 24]!;
  const kin = RUNES.filter((r) => r.aett === rune.aett && r !== rune);
  const link = (r: Rune) => (
    <Link className="text-link rn-link" to={path(r)}>
      <span className="rn-glyph" aria-hidden="true">{r.glyph}</span> {r.name}
    </Link>
  );
  return (
    <RoomShell room="runes" title={rune.name} lede={`${rune.meaning}. Rune ${at + 1} of 24, ${AETT_NAMES[rune.aett - 1]!.toLowerCase()}.`}>
      <article className="space-y-8">
        <div className="rn-fallen">
          <Stave rune={rune} />
          <div className="rn-body">
            <p>
              Unicode character: <span className="rn-glyph" lang="gem-Runr">{rune.glyph}</span>
            </p>
            <p>
              {NOT_REVERSIBLE.includes(rune.id)
                ? 'Looks the same turned end for end, so it has no reversed reading.'
                : `Modern reversed reading: ${rune.modern.reversed}`}
            </p>
            <Layers rune={rune} />
            <ModernReading rune={rune} />
          </div>
        </div>
        <section>
          <h2 className="text-2xl">Others in this group</h2>
          <ul className="flex flex-wrap gap-x-5">
            {kin.map((r) => (
              <li key={r.id}>{link(r)}</li>
            ))}
          </ul>
        </section>
        <nav className="flex flex-wrap items-center justify-between gap-4" aria-label="Runes">
          <span>Previous: {link(previous)}</span>
          <Link className="text-link rn-link" to="/encyclopedia/runes">
            All 24
          </Link>
          <span>Next: {link(next)}</span>
        </nav>
        <SourceList ids={RUNE_SOURCE_IDS} />
      </article>
    </RoomShell>
  );
}

export default function RunesEncyclopedia() {
  const { entryId } = useParams();
  if (!entryId) return <Index />;
  const rune = runeById.get(entryId);
  if (!rune) {
    return (
      <RoomShell room="runes" title="No such rune">
        <Link className="text-link" to="/encyclopedia/runes">
          See all 24 runes
        </Link>
      </RoomShell>
    );
  }
  return <Entry key={rune.id} rune={rune} />;
}
