import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { RoomShell, SourceList } from '../../ui/index.js';
import { figureById, FIGURES, inverseOf, reverseOf, type Figure } from './data.js';
import { Dots, spokenPattern } from './Dots.js';
import { points } from './chart.js';
import { GeomancyHistory } from './history.js';
import { GEOMANCY_SOURCE_IDS } from './sources.js';
import './styles.css';

function Select({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <label className="geo-filter">
      <span className="font-bold">{label}</span>
      <select className="field" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Any</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}

const unique = (values: string[]) => [...new Set(values)];

function Index() {
  const [text, setText] = useState('');
  const [planet, setPlanet] = useState('');
  const [element, setElement] = useState('');
  const [stability, setStability] = useState('');
  const needle = text.trim().toLowerCase();
  const shown = FIGURES.filter(
    (g) =>
      (!planet || g.planet === planet) &&
      (!element || g.element === element) &&
      (!stability || g.stability === stability) &&
      (!needle || `${g.name} ${g.english} ${g.keywords} ${g.meaning}`.toLowerCase().includes(needle)),
  ).sort((a, b) => a.pattern.join('').localeCompare(b.pattern.join('')));

  return (
    <RoomShell room="geomancy" title="The sixteen figures" lede="Listed by their points, from all single to all double. Rows run from head to feet.">
      <div className="space-y-8">
        <form className="geo-filters" role="search" onSubmit={(e) => e.preventDefault()}>
          <label className="geo-filter">
            <span className="font-bold">Search</span>
            <input className="field" type="search" value={text} maxLength={60} onChange={(e) => setText(e.target.value)} />
          </label>
          <Select label="Planet" value={planet} options={unique(FIGURES.map((g) => g.planet))} onChange={setPlanet} />
          <Select label="Element" value={element} options={['Fire', 'Air', 'Water', 'Earth']} onChange={setElement} />
          <Select label="Stability" value={stability} options={['stable', 'mobile']} onChange={setStability} />
        </form>
        <p role="status">{shown.length === 0 ? 'No figure matches. Loosen a filter or clear the search.' : `${shown.length} of 16 figures.`}</p>
        {shown.length > 0 && (
          <table className="geo-table">
            <thead>
              <tr>
                <th scope="col">Points</th>
                <th scope="col">Figure</th>
                <th scope="col">Planet</th>
                <th scope="col">Element</th>
                <th scope="col">Stability</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((g) => (
                <tr key={g.id}>
                  <td>
                    <Dots pattern={g.pattern} />
                    <span className="sr-only">{spokenPattern(g.pattern)}</span>
                  </td>
                  <th scope="row">
                    <Link className="text-link geo-entry-link" to={`/encyclopedia/geomancy/${g.id}`}>
                      {g.name}
                    </Link>
                    <span className="block font-normal">{g.english}</span>
                    <span className="geo-narrow font-normal">{`${g.planet}, ${g.element.toLowerCase()}, ${g.stability}`}</span>
                  </th>
                  <td>{g.planet}</td>
                  <td>{g.element}</td>
                  <td>{g.stability}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <GeomancyHistory />
      </div>
    </RoomShell>
  );
}

function Entry({ figure }: { figure: Figure }) {
  const at = FIGURES.indexOf(figure);
  const previous = FIGURES[(at + 15) % 16]!;
  const next = FIGURES[(at + 1) % 16]!;
  const link = (g: Figure) => (
    <Link className="text-link geo-entry-link" to={`/encyclopedia/geomancy/${g.id}`}>
      {g.name}
    </Link>
  );
  const facts: [string, string][] = [
    ['Points, head to feet', figure.pattern.join(', ')],
    ['Total', `${points(figure)}, so it ${points(figure) % 2 ? 'cannot' : 'can'} be a Judge`],
    ['Planet (Agrippa and modern handbooks)', figure.planet],
    ['Sign, Agrippa by house of the ruling planet', figure.signAgrippaRulers ?? 'Not clearly given in our source'],
    ['Sign, the other order Agrippa reports', figure.signAgrippaCommon],
    ['Sign, usual in modern handbooks', figure.signModern],
    ['Element of the figure (modern handbooks)', figure.element],
    ['Element of its modern sign', figure.signElement],
    ['Stability', figure.stability],
  ];
  return (
    <RoomShell room="geomancy" title={figure.name} lede={`${figure.english}: ${figure.keywords}.`}>
      <article className="space-y-6">
        <div className="geo-plate">
          <Dots pattern={figure.pattern} className="is-large" />
          <div className="max-w-reading space-y-3">
            <p>{figure.meaning}</p>
            <p className="italic">{figure.reflection}</p>
            <p className="text-sm text-muted">Meaning and question: Arcana editorial, summarising the Latin European tradition.</p>
          </div>
        </div>
        <dl className="geo-facts">
          {facts.map(([term, value]) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <section>
          <h2 className="text-2xl">Related figures</h2>
          <p>Inverse (every row swapped): {link(inverseOf(figure))}</p>
          <p>Reverse (read upside down): {link(reverseOf(figure))}</p>
          {(figure.id === 'puer' || figure.id === 'puella') && (
            <p className="max-w-reading">
              Puer and Puella are each other turned upside down, so a chart drawn or printed the other way up swaps them. Check the points,
              not only the name.
            </p>
          )}
        </section>
        <nav className="geo-pager" aria-label="Figures">
          <span>Previous: {link(previous)}</span>
          <Link className="text-link geo-entry-link" to="/encyclopedia/geomancy">
            All sixteen
          </Link>
          <span>Next: {link(next)}</span>
        </nav>
        <SourceList ids={GEOMANCY_SOURCE_IDS} />
      </article>
    </RoomShell>
  );
}

export default function GeomancyEncyclopedia() {
  const { entryId } = useParams();
  if (!entryId) return <Index />;
  const figure = figureById.get(entryId);
  if (!figure) {
    return (
      <RoomShell room="geomancy" title="No such figure">
        <Link className="text-link" to="/encyclopedia/geomancy">
          See all sixteen figures
        </Link>
      </RoomShell>
    );
  }
  return <Entry key={figure.id} figure={figure} />;
}
