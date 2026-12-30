import type { Rune } from './data.js';

/** The carving, stroke by stroke. Decorative: the rune's name is always given in text. */
export function Carving({ rune, reversed = false, animate = false }: { rune: Rune; reversed?: boolean; animate?: boolean }) {
  return (
    <svg className={`rn-carving${animate ? ' is-cutting' : ''}`} viewBox="-1 0 12 16" aria-hidden="true" focusable="false">
      <g transform={reversed ? 'rotate(180 5 8)' : undefined}>
        {rune.strokes.map(([x1, y1, x2, y2], i) => (
          <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} pathLength={1} style={{ animationDelay: `${i * 140}ms` }} />
        ))}
      </g>
    </svg>
  );
}

export function Stave({ rune, reversed, animate }: { rune: Rune; reversed?: boolean; animate?: boolean }) {
  return (
    <div className="rn-stave">
      <Carving rune={rune} reversed={reversed} animate={animate} />
    </div>
  );
}
