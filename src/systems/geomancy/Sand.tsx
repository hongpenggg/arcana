import { useRef, useState } from 'react';

/** Marks needed before a line counts as struck. They set the pace only. */
export const BEATS = 5;

/** The line's real points, ringed off two by two; what is left over is filled in indigo. */
export function Counted({ count }: { count: number }) {
  const pairs = Math.ceil(count / 2) - 1;
  const left = count - pairs * 2;
  return (
    <svg className="geo-counted" viewBox="0 0 320 20" preserveAspectRatio="xMinYMid meet" role="img" aria-label={`${count} points, ${left} left after pairing`}>
      {Array.from({ length: pairs }, (_, i) => (
        <rect key={i} className="geo-ring" x={i * 32 + 2} y="2" width="28" height="16" rx="8" style={{ animationDelay: `${i * 50}ms` }} />
      ))}
      {Array.from({ length: count }, (_, i) => (
        <circle key={i} className={i >= pairs * 2 ? 'is-left' : ''} cx={i * 16 + 8} cy="10" r={i >= pairs * 2 ? 5 : 3.5} />
      ))}
    </svg>
  );
}

/** The line being struck: drag across it, tap it, or press Enter. */
export function StrikeLine({ number, onStruck }: { number: number; onStruck: () => void }) {
  const [marks, setMarks] = useState<{ x: number; y: number }[]>([]);
  const drag = useRef<{ x: number; moved: boolean } | null>(null);
  const dragged = useRef(false);

  const spot = (element: HTMLElement, clientX: number, clientY: number, n: number) => {
    const box = element.getBoundingClientRect();
    if (!box.width) return { x: 8 + ((n * 17) % 84), y: 50 };
    return { x: ((clientX - box.left) / box.width) * 100, y: ((clientY - box.top) / box.height) * 100 };
  };

  return (
    <button
      type="button"
      className="geo-strike"
      aria-label={`Line ${number}: drag across, or tap ${BEATS} times. ${marks.length} marks so far.`}
      onPointerDown={(e) => {
        dragged.current = false;
        drag.current = { x: e.clientX, moved: false };
        e.currentTarget.setPointerCapture?.(e.pointerId);
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d || Math.abs(e.clientX - d.x) < 16) return;
        d.x = e.clientX;
        d.moved = true;
        dragged.current = true;
        const at = spot(e.currentTarget, e.clientX, e.clientY, marks.length);
        setMarks((m) => [...m, at]);
      }}
      onPointerUp={() => {
        const moved = drag.current?.moved;
        drag.current = null;
        if (moved && marks.length >= BEATS) onStruck();
      }}
      onPointerCancel={() => (drag.current = null)}
      onClick={(e) => {
        if (dragged.current) {
          dragged.current = false;
          return;
        }
        const next = [...marks, e.detail === 0 ? { x: 8 + ((marks.length * 19) % 84), y: 50 } : spot(e.currentTarget, e.clientX, e.clientY, marks.length)];
        setMarks(next);
        if (next.length >= BEATS) onStruck();
      }}
    >
      {marks.map((m, i) => (
        <span key={i} className="geo-poke" style={{ left: `${m.x}%`, top: `${m.y}%` }} />
      ))}
      <span className="geo-hint">{marks.length === 0 ? 'Drag across the sand, or tap' : 'Keep going'}</span>
    </button>
  );
}
