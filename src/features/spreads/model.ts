/** Grid, validation and compatibility rules for custom spreads. */
import { LIMITS } from '../../core/limits.js';
import type { Spread, SpreadPosition } from '../../core/types.js';

/** Tarot and the Lenormand line both stop at twelve cards. */
export const MAX_CARDS = 12;

/*
 * Half a slot, in card widths and card heights. A slot is 1.15 by 1.08, the spacing the
 * built-in spreads use, so a card moves in half-card steps and neighbours keep a gap.
 */
export const STEP_X = 0.575;
export const STEP_Y = 0.54;
export const MAX_COL = 10;
export const MAX_ROW = 6;
export const CLOTH_W = MAX_COL * STEP_X + 1;
export const CLOTH_H = MAX_ROW * STEP_Y + 1;

export interface Draft {
  name: string;
  description: string;
  positions: DraftPosition[];
}
export interface DraftPosition {
  key: string;
  name: string;
  description: string;
  col: number;
  row: number;
  crossed?: boolean;
}

export const clamp = (n: number, max: number) => Math.min(max, Math.max(0, n));
const round = (n: number) => Math.round(n * 1000) / 1000;

/** Two cards collide when they are less than a whole slot apart both ways. */
export const collides = (a: DraftPosition, b: { col: number; row: number }) =>
  Math.abs(a.col - b.col) < 2 && Math.abs(a.row - b.row) < 2;

export function freeSlot(positions: DraftPosition[]): { col: number; row: number } {
  for (let row = 0; row <= MAX_ROW; row += 2) {
    for (let col = 0; col <= MAX_COL; col += 2) {
      if (!positions.some((p) => collides(p, { col, row }))) return { col, row };
    }
  }
  return { col: 0, row: 0 };
}

export const newPosition = (positions: DraftPosition[]): DraftPosition => ({
  key: crypto.randomUUID(),
  name: '',
  description: '',
  ...freeSlot(positions),
});

export function toDraft(spread?: Spread): Draft {
  if (!spread) return { name: '', description: '', positions: [newPosition([])] };
  return {
    name: spread.name,
    description: spread.description,
    positions: spread.positions.map((p, i) => ({
      key: crypto.randomUUID(),
      name: p.name,
      description: p.description,
      col: clamp(Math.round((p.x ?? (i % 6) * 1.15) / STEP_X), MAX_COL),
      row: clamp(Math.round((p.y ?? Math.floor(i / 6) * 1.08) / STEP_Y), MAX_ROW),
      crossed: p.crossed,
    })),
  };
}

export function toSpread(draft: Draft, id: string): Spread {
  return {
    id,
    name: draft.name.trim(),
    description: draft.description.trim(),
    custom: true,
    positions: draft.positions.map((p): SpreadPosition => ({
      name: p.name.trim(),
      description: p.description.trim(),
      x: round(p.col * STEP_X),
      y: round(p.row * STEP_Y),
      ...(p.crossed ? { crossed: true } : {}),
    })),
  };
}

export interface Errors {
  name?: string;
  count?: string;
  positions: Record<string, { name?: string; place?: string }>;
  valid: boolean;
}

export function check(draft: Draft): Errors {
  const errors: Errors = { positions: {}, valid: true };
  const fail = () => (errors.valid = false);
  if (!draft.name.trim()) {
    errors.name = 'Give the spread a name.';
    fail();
  } else if (draft.name.length > LIMITS.spreadName) {
    errors.name = `Keep the name to ${LIMITS.spreadName} characters.`;
    fail();
  }
  if (draft.positions.length < 1 || draft.positions.length > MAX_CARDS) {
    errors.count = `A spread has between 1 and ${MAX_CARDS} positions.`;
    fail();
  }
  draft.positions.forEach((p, i) => {
    const own: Errors['positions'][string] = {};
    if (!p.name.trim()) own.name = 'Name this position.';
    const under = draft.positions.findIndex((o, j) => j < i && !p.crossed && !o.crossed && collides(o, p));
    if (under >= 0) own.place = `Card ${i + 1} overlaps card ${under + 1}. Move one of them.`;
    if (own.name || own.place) {
      errors.positions[p.key] = own;
      fail();
    }
  });
  return errors;
}

export const fitsTarot = (count: number) => count >= 1 && count <= MAX_CARDS;
export const fitsLenormand = (count: number) => count >= 2 && count <= MAX_CARDS;
