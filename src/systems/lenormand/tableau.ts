/**
 * Grand Tableau geometry. A position is the index 0-35 in the order the cards were laid.
 *
 * In the 8x4+4 layout the last four cards sit centred under columns 3 to 6. They take part
 * in columns, diagonals, knight moves and distance at those places; that placement is the
 * convention Arcana uses, and readers who set the four apart can ignore it.
 */
export type Layout = '8x4+4' | '9x4';

export const LAYOUTS: Record<Layout, { columns: number; rows: number; name: string }> = {
  '8x4+4': { columns: 8, rows: 5, name: 'Four rows of eight and a last row of four' },
  '9x4': { columns: 9, rows: 4, name: 'Four rows of nine' },
};

export interface Cell {
  row: number;
  col: number;
}

export function cellOf(index: number, layout: Layout = '8x4+4'): Cell {
  if (!Number.isInteger(index) || index < 0 || index > 35) throw new RangeError(`No tableau position ${index}.`);
  if (layout === '9x4') return { row: Math.floor(index / 9), col: index % 9 };
  return index < 32 ? { row: Math.floor(index / 8), col: index % 8 } : { row: 4, col: index - 30 };
}

export function indexAt(row: number, col: number, layout: Layout = '8x4+4'): number | null {
  const { columns, rows } = LAYOUTS[layout];
  if (row < 0 || row >= rows || col < 0 || col >= columns) return null;
  if (layout === '8x4+4' && row === 4) return col >= 2 && col <= 5 ? 30 + col : null;
  return row * columns + col;
}

/** The house a position belongs to: house n is the home of card n. */
export function houseOf(index: number): number {
  return index + 1;
}

const ALL = Array.from({ length: 36 }, (_, i) => i);

/** Chebyshev distance: the number of king moves between two positions. */
export function distance(a: number, b: number, layout: Layout = '8x4+4'): number {
  const x = cellOf(a, layout);
  const y = cellOf(b, layout);
  return Math.max(Math.abs(x.row - y.row), Math.abs(x.col - y.col));
}

export type Band = 'near' | 'middle' | 'far';

/** Touching is near, three or more steps is far. The thresholds are Arcana's choice. */
export function band(d: number): Band {
  return d <= 1 ? 'near' : d === 2 ? 'middle' : 'far';
}

export function neighbours(index: number, layout: Layout = '8x4+4'): number[] {
  return ALL.filter((i) => i !== index && distance(i, index, layout) === 1);
}

/** Positions a chess knight's move away. Knighting is a modern-school technique. */
export function knights(index: number, layout: Layout = '8x4+4'): number[] {
  const from = cellOf(index, layout);
  return ALL.filter((i) => {
    const to = cellOf(i, layout);
    const dr = Math.abs(to.row - from.row);
    const dc = Math.abs(to.col - from.col);
    return (dr === 1 && dc === 2) || (dr === 2 && dc === 1);
  });
}

export interface Lines {
  /** Same row, to the left, nearest last. */
  before: number[];
  /** Same row, to the right, nearest first. */
  after: number[];
  /** Same column, higher up, topmost first. */
  above: number[];
  /** Same column, lower down, nearest first. */
  below: number[];
  /** The four diagonals, each listed outward from the card. */
  diagonals: { upLeft: number[]; upRight: number[]; downLeft: number[]; downRight: number[] };
}

export function linesFrom(index: number, layout: Layout = '8x4+4'): Lines {
  const { row, col } = cellOf(index, layout);
  const ray = (dr: number, dc: number): number[] => {
    const out: number[] = [];
    for (let k = 1; k < 9; k++) {
      const next = indexAt(row + dr * k, col + dc * k, layout);
      if (next !== null) out.push(next);
    }
    return out;
  };
  return {
    before: ray(0, -1).reverse(),
    after: ray(0, 1),
    above: ray(-1, 0).reverse(),
    below: ray(1, 0),
    diagonals: { upLeft: ray(-1, -1), upRight: ray(-1, 1), downLeft: ray(1, -1), downRight: ray(1, 1) },
  };
}

/** Top left, top right, bottom left, bottom right of the main block. */
export function corners(layout: Layout = '8x4+4'): [number, number, number, number] {
  return layout === '9x4' ? [0, 8, 27, 35] : [0, 7, 24, 31];
}

/** The four cards under the main block, read as a closing sentence. 9x4 has none. */
export function closingCards(layout: Layout = '8x4+4'): number[] {
  return layout === '8x4+4' ? [32, 33, 34, 35] : [];
}
