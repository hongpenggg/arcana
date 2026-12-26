import type { Spread } from '../../core/types.js';

/** Card height divided by card width. */
export const CARD_RATIO = 1.73;

export interface Slot {
  /** Percentages of the board. */
  left: number;
  top: number;
  width: number;
  crossed: boolean;
}

export interface Layout {
  slots: Slot[];
  /** CSS aspect-ratio, width over height. */
  aspect: number;
  /** Board size in card widths. */
  columns: number;
}

export function layoutSpread(spread: Spread): Layout {
  const placed = spread.positions.every((p) => p.x !== undefined && p.y !== undefined);
  const perRow = Math.min(spread.positions.length, 4);
  const points = spread.positions.map((p, i) =>
    placed ? { x: p.x as number, y: p.y as number } : { x: (i % perRow) * 1.15, y: Math.floor(i / perRow) * 1.08 },
  );
  const minX = Math.min(...points.map((p) => p.x));
  const minY = Math.min(...points.map((p) => p.y));
  const columns = Math.max(...points.map((p) => p.x - minX)) + 1;
  const rows = Math.max(...points.map((p) => p.y - minY)) + 1;
  return {
    columns,
    aspect: columns / (rows * CARD_RATIO),
    slots: points.map((p, i) => ({
      left: ((p.x - minX) / columns) * 100,
      top: ((p.y - minY) / rows) * 100,
      width: 100 / columns,
      crossed: spread.positions[i]?.crossed === true,
    })),
  };
}
