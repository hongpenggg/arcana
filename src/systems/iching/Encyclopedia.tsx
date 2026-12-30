import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { RoomShell, SourceList } from '../../ui/index.js';
import { hexagramByLines, hexagrams, trigrams, type Hexagram } from './data.js';
import { Figure } from './Figure.js';
import { NamePlate } from './NamePlate.js';
import { PassageView, ScriptControls, useScript } from './Passages.js';
import { lineLabel, lineName } from './reading.js';
import { complementPattern, inversePattern, nuclearPattern } from './relations.js';
import { entryPath } from './ResultView.js';
import { IChingSources } from './sourceIds.js';
import { hexagramText } from './text.js';
import './styles.css';

const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

const matches = (h: Hexagram, query: string) => {
  const q = plain(query.trim());
  if (!q) return true;
  if (/^\d+$/.test(q)) return h.number === Number(q);
  return [h.traditional, h.simplified, h.pinyin, h.pinyin.replace(' ', ''), h.english, h.legge, h.upper.image, h.lower.image]
    .map(plain)
    .some((v) => v.includes(q));
};

const asLines = (pattern: string) => [...pattern].map((c) => (c === '1' ? 7 : 8));

function Index() {
  const [query, setQuery] = useState('');
  const found = hexagrams.filter((h) => matches(h, query));
  return (
    <RoomShell room="iching" title="The 64 hexagrams" lede="Find a hexagram by its two trigrams, or search by name or number.">
      <div className="space-y-8">
        <form role="search" onSubmit={(e) => e.preventDefault()} className="max-w-sm">
          <label className="block font-bold">
            Search hexagrams
            <input
              className="field mt-1 font-normal"
              type="search"
              maxLength={60}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="復, fu, return or 24"
            />
          </label>
        </form>
        {query.trim() ? (
          <section aria-label="Search results">
            <p role="status">
              {found.length === 0 ? 'No hexagram matches. Try a number from 1 to 64 or part of a name.' : `${found.length} found.`}
            </p>
            <ul className="ic-results">
              {found.map((h) => (
                <li key={h.id}>
                  <Link to={entryPath(h)}>
                    <span className="ic-symbol" aria-hidden="true">
                      {h.symbol}
                    </span>
                    <span lang="zh-Hant" className="font-display text-xl">
                      {h.traditional}
                    </span>
                    <span>
                      {h.number}. {h.english}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : (
          // The table scrolls sideways on a phone, so the region must be reachable by keyboard.
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          <div className="ic-scroll" tabIndex={0} role="region" aria-label="Trigram lookup table">
            <table className="ic-table">
              <caption className="text-left text-sm text-muted">Rows give the lower trigram, columns the upper.</caption>
              <thead>
                <tr>
                  <td />
                  {trigrams.map((t) => (
                    <th key={t.id} scope="col">
                      <span aria-hidden="true">{t.symbol}</span> <span lang="zh-Hant">{t.chinese}</span>
                      <span className="block text-xs font-normal">{t.image.split(' ')[0]}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {trigrams.map((lower) => (
                  <tr key={lower.id}>
                    <th scope="row">
                      <span aria-hidden="true">{lower.symbol}</span> <span lang="zh-Hant">{lower.chinese}</span>
                      <span className="block text-xs font-normal">{lower.image.split(' ')[0]}</span>
                    </th>
                    {trigrams.map((upper) => {
                      const h = hexagramByLines(lower.lines + upper.lines);
                      return (
                        <td key={upper.id}>
                          <Link to={entryPath(h)} aria-label={`${h.number}. ${h.english} ${h.traditional}`}>
                            <span lang="zh-Hant" className="ic-cell-name">
                              {h.traditional}
                            </span>
                            <span className="text-xs">{h.number}</span>
                          </Link>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <section className="max-w-reading">
          <h2 className="font-display text-xl">How the translation was checked</h2>
          <p className="mt-2">
            Legge’s English comes from a scan of the 1882 edition on Wikisource, much of it not yet proofread there. Arcana read
            every judgment, image and line text once for scanning damage and compared doubtful places with other pages of the same
            edition where it could. It was not checked against the page images, so small errors may remain.
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl">Sources</h2>
          <SourceList ids={IChingSources} />
        </section>
      </div>
    </RoomShell>
  );
}

function Entry({ hexagram: h }: { hexagram: Hexagram }) {
  const [script, setScript] = useScript();
  const text = hexagramText(h.number);
  const related = [
    { name: 'Turned upside down', zh: '綜卦', h: hexagramByLines(inversePattern(h.lines)) },
    { name: 'Every line reversed', zh: '錯卦', h: hexagramByLines(complementPattern(h.lines)) },
    { name: 'Hidden inside, lines two to five', zh: '互卦', h: hexagramByLines(nuclearPattern(h.lines)) },
  ];
  const previous = hexagrams[(h.number + 62) % 64]!;
  const next = hexagrams[h.number % 64]!;
  return (
    <RoomShell room="iching" title={`Hexagram ${h.number}: ${h.english}`}>
      <div className="ic-reading">
        <p>
          <Link to="/encyclopedia/iching">All 64 hexagrams</Link>
        </p>
        <div className="ic-head">
          <NamePlate hexagram={h} simplified={script.simplified} />
          <Figure lines={asLines(h.lines) as (7 | 8)[]} label={`Hexagram ${h.number}`} />
        </div>
        <p className="max-w-reading">
          <span className="text-xs text-muted">Background (Arcana editorial): </span>
          {text.context}
        </p>
        <ScriptControls script={script} onChange={setScript} />
        <section>
          <PassageView passage={text.judgment} script={script} heading={<h2 className="ic-h2">Judgment</h2>} />
          <PassageView passage={text.image} script={script} heading={<h2 className="ic-h2">Image</h2>} />
        </section>
        <section>
          <h2 className="ic-h2">The six lines, from the bottom</h2>
          {text.lines.map((l, i) => (
            <PassageView
              key={i}
              passage={l}
              script={script}
              heading={
                <h3 className="ic-h3">
                  {lineName(i + 1)}, <span lang="zh-Hant">{lineLabel(i + 1, h.lines[i] === '1')}</span>
                </h3>
              }
            />
          ))}
          {text.extra && (
            <PassageView
              passage={text.extra}
              script={script}
              heading={<h3 className="ic-h3">When all six change: {h.number === 1 ? '用九' : '用六'}</h3>}
            />
          )}
        </section>
        <section>
          <h2 className="ic-h2">Related hexagrams</h2>
          <ul className="ic-related">
            {related.map((r) => (
              <li key={r.zh}>
                <span className="block text-sm text-muted">
                  {r.name} (<span lang="zh-Hant">{r.zh}</span>)
                </span>
                <Link to={entryPath(r.h)}>
                  <span lang="zh-Hant">{r.h.traditional}</span> {r.h.number}. {r.h.english}
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <nav aria-label="Neighbouring hexagrams" className="ic-neighbours">
          <Link to={entryPath(previous)}>
            Previous: {previous.number}. {previous.english}
          </Link>
          <Link to={entryPath(next)}>
            Next: {next.number}. {next.english}
          </Link>
        </nav>
        <section>
          <h2 className="ic-h2">Sources</h2>
          <SourceList ids={IChingSources} />
        </section>
      </div>
    </RoomShell>
  );
}

export default function Encyclopedia() {
  const { entryId } = useParams();
  if (entryId === undefined) return <Index />;
  const h = hexagrams.find((x) => x.id === entryId);
  if (!h) {
    return (
      <RoomShell room="iching" title="No such hexagram">
        <p>
          The hexagrams are numbered 1 to 64. <Link to="/encyclopedia/iching">See all of them</Link>.
        </p>
      </RoomShell>
    );
  }
  return <Entry key={h.id} hexagram={h} />;
}
