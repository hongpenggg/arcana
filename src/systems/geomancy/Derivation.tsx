import { Link } from 'react-router';
import { NODE_NAMES, NODE_ROLES, PARENTS, type Chart, type NodeId } from './chart.js';
import { ROW_NAMES, type Figure } from './data.js';
import { Dots } from './Dots.js';

const pts = (n: number) => (n === 1 ? '1 point' : `${n} points`);

function Term({ figure, label }: { figure: Figure; label: string }) {
  return (
    <figure className="geo-term">
      <Dots pattern={figure.pattern} />
      <figcaption>
        {label}
        <br />
        <strong>{figure.name}</strong>
      </figcaption>
    </figure>
  );
}

/** How one figure in the chart was made. */
export function Derivation({ chart, id, strokes, animate = false }: { chart: Chart; id: NodeId; strokes: readonly number[]; animate?: boolean }) {
  const figure = chart[id];
  const pair = PARENTS[id];
  const daughter = id.startsWith('d') ? Number(id[1]) - 1 : undefined;
  const mother = id.startsWith('m') ? Number(id[1]) - 1 : undefined;
  const role = id in NODE_ROLES ? NODE_ROLES[id as keyof typeof NODE_ROLES] : undefined;

  return (
    <div className={`geo-derivation${animate ? ' is-fresh' : ''}`} key={id}>
      <h3 className="text-xl">
        {NODE_NAMES[id]}:{' '}
        <Link className="text-link" to={`/encyclopedia/geomancy/${figure.id}`}>
          {figure.name}
        </Link>
        , {figure.english}
      </h3>
      {role && <p>Stands for {role}.</p>}

      {pair && (
        <>
          <div className="geo-sum">
            <Term figure={chart[pair[0]]} label={NODE_NAMES[pair[0]]} />
            <span className="geo-op" aria-label="added to">+</span>
            <Term figure={chart[pair[1]]} label={NODE_NAMES[pair[1]]} />
            <span className="geo-op" aria-label="gives">=</span>
            <Term figure={figure} label={NODE_NAMES[id]} />
          </div>
          <ul className="geo-rows">
            {ROW_NAMES.map((row, i) => {
              const a = chart[pair[0]].pattern[i] as number;
              const b = chart[pair[1]].pattern[i] as number;
              return (
                <li key={row}>
                  {row}: {a} + {b} = {a + b}, {(a + b) % 2 ? 'odd, so 1 point' : 'even, so 2 points'}
                </li>
              );
            })}
          </ul>
        </>
      )}

      {daughter !== undefined && (
        <>
          <p>
            No adding here. Take the {ROW_NAMES[daughter]} row of each Mother, First to Fourth, and stack them head to feet.
          </p>
          <ul className="geo-rows">
            {(['m1', 'm2', 'm3', 'm4'] as const).map((m, i) => (
              <li key={m}>
                {ROW_NAMES[i]}: {ROW_NAMES[daughter]} of {NODE_NAMES[m]} ({chart[m].name}), {pts(figure.pattern[i] as number)}
              </li>
            ))}
          </ul>
        </>
      )}

      {mother !== undefined && (
        <ul className="geo-rows">
          {ROW_NAMES.map((row, i) => {
            const count = strokes[mother * 4 + i] as number;
            return (
              <li key={row}>
                {row}: line {mother * 4 + i + 1} had {count} points, {count % 2 ? 'odd, so 1' : 'even, so 2'}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
