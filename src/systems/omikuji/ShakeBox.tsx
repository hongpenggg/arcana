import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { hanNumber } from './numerals.js';

/** Progress needed before a stick works its way out. */
const FULL = 100;
const PER_TAP = 17;
const PER_HOLD_TICK = 4;
const PER_PIXEL = 0.09;

export interface ShakeBoxProps {
  /** Set once the stick is out. */
  number?: number;
  onShaken: () => void;
}

/** A hexagonal wooden box: shake it by holding, dragging, tapping or with the keyboard. */
export function ShakeBox({ number, onShaken }: ShakeBoxProps) {
  const [progress, setProgress] = useState(0);
  const [rocking, setRocking] = useState(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const hold = useRef<number | undefined>(undefined);
  const settle = useRef<number | undefined>(undefined);
  const done = number !== undefined;

  const add = (amount: number) => {
    setProgress((p) => Math.min(FULL, p + amount));
    setRocking(true);
    window.clearTimeout(settle.current);
    settle.current = window.setTimeout(() => setRocking(false), 320);
  };

  const release = () => {
    window.clearInterval(hold.current);
    last.current = null;
  };

  useEffect(() => {
    if (progress >= FULL && !done) {
      release();
      onShaken();
    }
  }, [progress, done, onShaken]);

  useEffect(
    () => () => {
      window.clearInterval(hold.current);
      window.clearTimeout(settle.current);
    },
    [],
  );

  const press = (e: PointerEvent<HTMLButtonElement>) => {
    if (done) return;
    release();
    last.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture?.(e.pointerId);
    hold.current = window.setInterval(() => add(PER_HOLD_TICK), 110);
  };

  const drag = (e: PointerEvent<HTMLButtonElement>) => {
    if (!last.current || done) return;
    const distance = Math.hypot(e.clientX - last.current.x, e.clientY - last.current.y);
    last.current = { x: e.clientX, y: e.clientY };
    add(distance * PER_PIXEL);
  };

  return (
    <div className="omk-shaker">
      <button
        type="button"
        className={`omk-box${rocking && !done ? ' is-rocking' : ''}${done ? ' is-tipped' : ''}`}
        aria-label={done ? `The box has given stick ${number}` : 'Shake the box'}
        aria-describedby="omk-shake-help"
        disabled={done}
        onPointerDown={press}
        onPointerMove={drag}
        onPointerUp={release}
        onPointerCancel={release}
        onClick={() => !done && add(PER_TAP)}
      >
        <svg viewBox="0 0 160 260" aria-hidden="true" focusable="false">
          <polygon points="20,46 56,66 56,246 20,226" fill="#8a5a2e" />
          <polygon points="56,66 116,66 116,246 56,246" fill="#c08a4e" />
          <polygon points="116,66 140,46 140,226 116,246" fill="#a06f39" />
          <polygon points="20,46 44,26 104,26 140,46 116,66 56,66" fill="#d6a566" />
          <ellipse cx="80" cy="46" rx="9" ry="5" fill="#2a1a0d" />
          <path d="M66 92v128M80 80v150M97 98v112" stroke="#8a5a2e" strokeOpacity="0.35" strokeWidth="1.5" />
          <text x="86" y="118" fill="#2a1a0d" fontSize="26" style={{ writingMode: 'vertical-rl' }} lang="ja">
            御神籤
          </text>
        </svg>
      </button>
      <div className="omk-stick-slot" aria-hidden="true">
        {done && (
          <span className="omk-stick" lang="ja">
            第{hanNumber(number)}番
          </span>
        )}
      </div>
      <p id="omk-shake-help" className="omk-help">
        {done
          ? `Stick number ${number} has come out.`
          : 'Press and hold, drag it about, or tap it. From the keyboard, press Enter a few times.'}
      </p>
      {!done && <progress className="omk-progress" max={FULL} value={progress} aria-label="Shaking" />}
    </div>
  );
}
