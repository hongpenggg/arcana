import { useState } from 'react';
import { HOUSE_NODES, HOUSES, perfections, type Chart, type NodeId } from './chart.js';
import { Dots } from './Dots.js';

/** The square chart of medieval astrology, in a 400 by 400 space, houses running anticlockwise from the left. */
const CELLS: { outline: string; at: [number, number] }[] = [
  { outline: '0,200 100,100 200,200 100,300', at: [100, 200] },
  { outline: '0,200 100,300 0,400', at: [34, 300] },
  { outline: '0,400 100,300 200,400', at: [100, 366] },
  { outline: '200,400 100,300 200,200 300,300', at: [200, 300] },
  { outline: '200,400 300,300 400,400', at: [300, 366] },
  { outline: '400,400 300,300 400,200', at: [366, 300] },
  { outline: '400,200 300,300 200,200 300,100', at: [300, 200] },
  { outline: '400,200 300,100 400,0', at: [366, 100] },
  { outline: '400,0 300,100 200,0', at: [300, 34] },
  { outline: '200,0 300,100 200,200 100,100', at: [200, 100] },
  { outline: '200,0 100,100 0,0', at: [100, 34] },
  { outline: '0,0 100,100 0,200', at: [34, 100] },
];

export function HouseChart({ chart }: { chart: Chart }) {
  const [quesited, setQuesited] = useState(0);
  const figureAt = (house: number) => chart[HOUSE_NODES[house - 1] as NodeId];
  const found = quesited ? perfections(chart, quesited) : [];
  return (
    <div className="geo-houses">
      <div className="geo-square">
        <svg viewBox="-2 -2 404 404" aria-hidden="true" focusable="false">
          {CELLS.map((cell, i) => (
            <polygon key={cell.outline} points={cell.outline} className={i === 0 ? 'is-querent' : i + 1 === quesited ? 'is-quesited' : ''} />
          ))}
        </svg>
        {CELLS.map((cell, i) => (
          <span key={cell.outline} className="geo-house-mark" aria-hidden="true" style={{ left: `${cell.at[0] / 4}%`, top: `${cell.at[1] / 4}%` }}>
            <b>{i + 1}</b>
            <Dots pattern={figureAt(i + 1).pattern} />
          </span>
        ))}
      </div>
      <div>
        <ol className="geo-house-list">
          {HOUSES.map((h) => (
            <li key={h.number}>
              <strong>{figureAt(h.number).name}</strong>: {h.topic}
            </li>
          ))}
        </ol>
      </div>
      <div className="geo-perfection">
        <label className="block font-bold" htmlFor="geo-quesited">
          Which house is your question about?
        </label>
        <select id="geo-quesited" className="field max-w-full" value={quesited} onChange={(e) => setQuesited(Number(e.target.value))}>
          <option value={0}>Choose a house</option>
          {HOUSES.slice(1).map((h) => (
            <option key={h.number} value={h.number}>
              {h.number}: {h.topic}
            </option>
          ))}
        </select>
        <div aria-live="polite">
          {quesited > 0 &&
            (found.length === 0 ? (
              <p>Denial: house 1 and house {quesited} are not linked by any of the four modes. Traditionally a no, or not by this road.</p>
            ) : (
              <ul>
                {found.map((p, i) => (
                  <li key={i}>
                    <strong>{p.mode[0]!.toUpperCase() + p.mode.slice(1)}.</strong> {p.detail}
                  </li>
                ))}
              </ul>
            ))}
        </div>
      </div>
    </div>
  );
}
