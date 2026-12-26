import { useState } from 'react';
import { Link } from 'react-router';
import type { ResultOf } from '../../core/types.js';
import { chartFromStrokes, NODE_IDS, NODE_NAMES, NODE_ROLES, points, type Chart, type NodeId } from './chart.js';
import { inverseOf, reverseOf } from './data.js';
import { Derivation } from './Derivation.js';
import { Dots } from './Dots.js';
import { HouseChart } from './HouseChart.js';
import { Shield } from './Shield.js';
import './styles.css';

const ALL = new Set(NODE_IDS);

function Meaning({ chart, id }: { chart: Chart; id: 'rw' | 'lw' | 'j' | 'r' }) {
  const figure = chart[id];
  return (
    <article className="geo-meaning">
      <Dots pattern={figure.pattern} />
      <div>
        <h3 className="text-xl">
          {NODE_NAMES[id]}: {figure.name}
        </h3>
        <p className="text-sm text-muted">
          {NODE_ROLES[id]}. {figure.planet}, {figure.element.toLowerCase()}, {figure.stability}.
        </p>
        <p className="mt-2">{figure.meaning}</p>
        <p className="mt-1 italic">{figure.reflection}</p>
      </div>
    </article>
  );
}

export default function GeomancyResultView({ result, compact = false }: { result: ResultOf<'geomancy'>; compact?: boolean }) {
  const chart = chartFromStrokes(result.strokes);
  const [selected, setSelected] = useState<NodeId>('j');
  const others = NODE_IDS.filter((id) => !['rw', 'lw', 'j', 'r'].includes(id));

  return (
    <div data-room="geomancy" className={`geo-result${compact ? ' is-compact' : ''}`}>
      <p className="geo-verdict">
        The Judge is <strong>{chart.j.name}</strong>, {chart.j.english.toLowerCase()} ({chart.j.keywords}), from{' '}
        {chart.rw.name} and {chart.lw.name}.
      </p>
      <div className={compact ? '' : 'geo-board'}>
        <Shield chart={chart} revealed={ALL} selected={selected} onSelect={setSelected} />
        {!compact && (
          <div className="panel geo-panel" aria-live="polite">
            <p className="text-sm text-muted">Choose any figure to see how it was made.</p>
            <Derivation chart={chart} id={selected} strokes={result.strokes} />
          </div>
        )}
      </div>

      {!compact && (
        <>
          <section aria-label="The answer">
            <h2 className="text-2xl">Judge, Witnesses and Reconciler</h2>
            <p className="text-sm">
              The Judge holds {points(chart.j)} points. It is always an even number, so only eight of the sixteen figures can sit there.
              Meanings are a modern summary of the European tradition.
            </p>
            <div className="geo-meanings">
              {(['j', 'rw', 'lw', 'r'] as const).map((id) => (
                <Meaning key={id} chart={chart} id={id} />
              ))}
            </div>
          </section>

          <section aria-label="House chart">
            <h2 className="text-2xl">The twelve houses</h2>
            <p className="max-w-reading">
              Here the Mothers fill houses 1 to 4, the Daughters 5 to 8 and the Nieces 9 to 12. This is one documented convention.
              Another, printed with Agrippa, starts on the angles: Mothers in houses 1, 10, 7 and 4.
            </p>
            <HouseChart chart={chart} />
          </section>

          <details className="geo-others">
            <summary>The other twelve figures and their meanings</summary>
            <ul>
              {others.map((id) => {
                const g = chart[id];
                return (
                  <li key={id}>
                    <Dots pattern={g.pattern} />
                    <p>
                      <strong>
                        {NODE_NAMES[id]}:{' '}
                        <Link className="text-link" to={`/encyclopedia/geomancy/${g.id}`}>
                          {g.name}
                        </Link>
                      </strong>
                      . {g.meaning} Inverse {inverseOf(g).name}, reverse {reverseOf(g).name}.
                    </p>
                  </li>
                );
              })}
            </ul>
          </details>
        </>
      )}
    </div>
  );
}
