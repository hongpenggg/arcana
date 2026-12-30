import { useRef, useState, type PointerEvent } from 'react';

/** Rhythmic shakes needed before the stick falls. */
export const RISE_FULL = 8;
const DRAG_PER_SHAKE = 45;

export interface CylinderProps {
  fallen: boolean;
  onShake: () => void;
  onFallen: () => void;
}

/** A tilted bamboo cylinder. Steady shaking walks one stick up until it drops out. */
export function Cylinder({ fallen, onShake, onFallen }: CylinderProps) {
  const [rise, setRise] = useState(0);
  const [jolt, setJolt] = useState(0);
  const last = useRef(-Infinity);
  const drag = useRef<{ y: number; travelled: number } | null>(null);
  const risen = useRef(0);

  const shake = () => {
    if (fallen || risen.current >= RISE_FULL) return;
    const now = performance.now();
    const gap = now - last.current;
    last.current = now;
    // A steady beat moves the stick further than a frantic or broken one.
    const steady = risen.current === 0 || (gap >= 180 && gap <= 900);
    risen.current = Math.min(RISE_FULL, risen.current + (steady ? 1 : 0.5));
    setRise(risen.current);
    setJolt((j) => j + 1);
    onShake();
    if (risen.current >= RISE_FULL) onFallen();
  };

  const move = (e: PointerEvent) => {
    if (!drag.current) return;
    drag.current.travelled += Math.abs(e.clientY - drag.current.y);
    drag.current.y = e.clientY;
    if (drag.current.travelled >= DRAG_PER_SHAKE) {
      drag.current.travelled = 0;
      shake();
    }
  };
  const release = () => {
    drag.current = null;
  };

  return (
    <div className="kc-cylinder">
      <div
        className="kc-tube"
        onPointerDown={(e) => {
          drag.current = { y: e.clientY, travelled: 0 };
          e.currentTarget.setPointerCapture?.(e.pointerId);
        }}
        onPointerMove={move}
        onPointerUp={release}
        onPointerCancel={release}
      >
        <svg viewBox="0 0 220 300" aria-hidden="true" focusable="false">
          <g transform="rotate(18 110 210)">
            <g key={jolt} className={jolt > 0 && !fallen ? 'kc-jolt' : undefined}>
              <ellipse cx="110" cy="132" rx="46" ry="12" fill="#1c0405" />
              {[-34, -25, -17, -9, 0, 9, 17, 26, 34].map((x, i) => {
                const chosen = x === 0;
                if (chosen && fallen) return null;
                const lift = chosen ? rise * 12 : ((i * 7 + jolt * 5) % 4) * 3;
                return (
                  <g key={x} transform={`translate(${110 + x} ${76 - lift + Math.abs(x) * 0.35}) rotate(${x * 0.12})`}>
                    <rect x="-3.5" width="7" height="110" rx="2" fill={chosen ? '#e8c583' : '#c99e5c'} />
                    <rect x="-3.5" width="7" height="16" rx="2" fill="#b3261c" />
                  </g>
                );
              })}
              <path d="M62 132c0 7 21 12 48 12s48-5 48-12v128c0 7-21 12-48 12s-48-5-48-12z" fill="#7d7a34" />
              <path d="M62 132c0 7 21 12 48 12s48-5 48-12" fill="none" stroke="#c9b865" strokeWidth="3" />
              <path d="M62 176c0 7 21 12 48 12s48-5 48-12M62 232c0 7 21 12 48 12s48-5 48-12" fill="none" stroke="#3f3c16" strokeWidth="4" />
              <path d="M76 146v118" stroke="#c9b865" strokeOpacity="0.5" strokeWidth="6" />
              <rect x="96" y="188" width="28" height="44" fill="#b3261c" />
              <text x="110" y="220" textAnchor="middle" fontSize="22" fill="#f6d58c" lang="zh-Hant">
                籤
              </text>
            </g>
          </g>
        </svg>
      </div>
      {!fallen && (
        <>
          <button type="button" className="kc-shake" onClick={shake} aria-describedby="kc-shake-help">
            Shake
          </button>
          <p id="kc-shake-help" className="kc-help">
            Press Shake, or drag the cylinder up and down, in a steady beat until a stick falls.
          </p>
          <progress className="kc-progress" max={RISE_FULL} value={rise} aria-label="Stick rising" />
        </>
      )}
    </div>
  );
}
