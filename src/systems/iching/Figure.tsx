/** A hexagram brushed in ink. Lines are listed bottom first and drawn from the bottom up. */
import type { LineValue } from '../../core/types.js';
import { lineName } from './reading.js';
import { isChanging, isYang } from './relations.js';

// Three hand-drawn stroke outlines, so that neighbouring lines are not identical.
const STROKES = [
  'M3 7C10 2 22 3 40 4C62 5 80 2 95 4C100 5 99 13 93 14C74 17 55 14 36 15C22 16 12 18 5 16C0 14 0 9 3 7Z',
  'M4 4C16 6 34 2 52 3C70 4 84 5 94 3C99 4 100 14 95 15C78 14 62 17 44 16C28 15 14 14 6 16C1 15 1 6 4 4Z',
  'M2 9C6 3 18 4 34 3C54 2 76 5 96 3C100 6 98 15 92 16C72 15 58 14 40 16C24 17 12 15 6 15C2 14 1 11 2 9Z',
];

function Stroke({ yang, variant }: { yang: boolean; variant: number }) {
  const path = STROKES[variant % STROKES.length]!;
  return (
    <svg className="ic-stroke" viewBox="0 0 220 20" preserveAspectRatio="none" aria-hidden="true">
      {yang ? (
        <path d={path} transform="scale(2.2 1)" />
      ) : (
        <>
          <path d={path} transform="scale(0.92 1)" />
          <path d={STROKES[(variant + 1) % STROKES.length]} transform="translate(128 0) scale(0.92 1)" />
        </>
      )}
    </svg>
  );
}

export interface FigureProps {
  /** Six values, or fewer while a cast is under way. 7 and 8 draw a settled line. */
  lines: readonly LineValue[];
  label: string;
  size?: 'small' | 'large';
  /** Brush each line as it appears. */
  brush?: boolean;
  /** Positions (1 to 6) that have just been turned over, to be animated across. */
  turned?: readonly number[];
}

export function describeLine(v: LineValue, position: number): string {
  return `${lineName(position)}: ${isYang(v) ? 'solid' : 'broken'}${isChanging(v) ? ', changing' : ''}`;
}

export function Figure({ lines, label, size = 'large', brush = false, turned = [] }: FigureProps) {
  const spoken = lines.length ? lines.map((v, i) => describeLine(v, i + 1)).join('; ') : 'no lines yet';
  return (
    <div className={`ic-figure ic-figure-${size}`} role="img" aria-label={`${label}. ${spoken}.`}>
      {[6, 5, 4, 3, 2, 1].map((position) => {
        const v = lines[position - 1];
        const cls = [
          'ic-line',
          v !== undefined && isChanging(v) ? 'ic-changing' : '',
          brush ? 'ic-brush' : '',
          turned.includes(position) ? 'ic-turned' : '',
        ];
        return (
          <div key={position} className={cls.filter(Boolean).join(' ')} data-position={position}>
            {v === undefined ? <span className="ic-empty" /> : <Stroke yang={isYang(v)} variant={position} />}
            <span className="ic-mark" aria-hidden="true">
              {v === 9 ? '○' : v === 6 ? '×' : ''}
            </span>
          </div>
        );
      })}
    </div>
  );
}
