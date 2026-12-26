/** The reading cloth: cards on a snapping grid, moved by dragging or with the arrow keys. */
import { useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { clamp, CLOTH_H, CLOTH_W, MAX_COL, MAX_ROW, STEP_X, STEP_Y, type DraftPosition } from './model.js';

const pct = (n: number, of: number) => `${(n / of) * 100}%`;

export interface ClothProps {
  positions: DraftPosition[];
  selected?: string;
  onSelect?: (key: string) => void;
  /** Omit for a still preview. */
  onMove?: (key: string, col: number, row: number) => void;
}

const cloth = 'relative w-full rounded-lg border border-rule bg-[#1f3d37]';

export function Cloth({ positions, selected, onSelect, onMove }: ClothProps) {
  const board = useRef<HTMLDivElement>(null);
  const drag = useRef<{ key: string; dx: number; dy: number } | null>(null);
  const editable = Boolean(onMove);

  const place = (p: DraftPosition) => ({
    left: pct(p.col * STEP_X, CLOTH_W),
    top: pct(p.row * STEP_Y, CLOTH_H),
    width: pct(1, CLOTH_W),
    height: pct(1, CLOTH_H),
    transform: p.crossed ? 'rotate(90deg)' : undefined,
  });

  const down = (p: DraftPosition) => (e: PointerEvent<HTMLButtonElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    drag.current = { key: p.key, dx: e.clientX - box.left, dy: e.clientY - box.top };
    e.currentTarget.setPointerCapture?.(e.pointerId);
    onSelect?.(p.key);
  };

  const move = (e: PointerEvent) => {
    const held = drag.current;
    const box = board.current?.getBoundingClientRect();
    if (!held || !box?.width) return;
    const x = ((e.clientX - held.dx - box.left) / box.width) * CLOTH_W;
    const y = ((e.clientY - held.dy - box.top) / box.height) * CLOTH_H;
    onMove?.(held.key, clamp(Math.round(x / STEP_X), MAX_COL), clamp(Math.round(y / STEP_Y), MAX_ROW));
  };

  const end = () => {
    drag.current = null;
  };

  const key = (p: DraftPosition) => (e: KeyboardEvent) => {
    const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!by) return;
    e.preventDefault();
    onMove?.(p.key, clamp(p.col + by[0]!, MAX_COL), clamp(p.row + by[1]!, MAX_ROW));
  };

  return (
    <div
      ref={board}
      className={cloth}
      style={{
        aspectRatio: `${CLOTH_W * 3} / ${CLOTH_H * 5}`,
        backgroundImage: editable
          ? 'radial-gradient(rgb(255 255 255 / 0.22) 1px, transparent 1.5px)'
          : undefined,
        backgroundSize: `${pct(STEP_X, CLOTH_W - STEP_X)} ${pct(STEP_Y, CLOTH_H - STEP_Y)}`,
      }}
    >
      {positions.map((p, i) => {
        const face = `absolute flex items-center justify-center rounded border-2 font-display text-lg ${
          p.key === selected ? 'z-10 border-gold bg-[#3a2f66] text-gold' : 'border-[#d9d2ff] bg-[#1b1740] text-[#ece8ff]'
        }`;
        return editable ? (
          <button
            key={p.key}
            type="button"
            style={place(p)}
            className={`${face} cursor-grab touch-none select-none active:cursor-grabbing`}
            aria-label={`Card ${i + 1}${p.name ? `, ${p.name}` : ''}. Column ${p.col + 1}, row ${p.row + 1}. Arrow keys move it.`}
            aria-pressed={p.key === selected}
            onPointerDown={down(p)}
            onPointerMove={move}
            onPointerUp={end}
            onPointerCancel={end}
            onClick={() => onSelect?.(p.key)}
            onKeyDown={key(p)}
          >
            {i + 1}
          </button>
        ) : (
          <span key={p.key} aria-hidden="true" style={place(p)} className={face}>
            {i + 1}
          </span>
        );
      })}
    </div>
  );
}
