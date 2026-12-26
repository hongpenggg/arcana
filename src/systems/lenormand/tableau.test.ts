import { describe, expect, it } from 'vitest';
import { band, cellOf, closingCards, corners, distance, houseOf, indexAt, knights, linesFrom, neighbours, type Layout } from './tableau.js';

const all = Array.from({ length: 36 }, (_, i) => i);

describe.each<Layout>(['8x4+4', '9x4'])('layout %s', (layout) => {
  it('maps every position to its own cell and back', () => {
    const cells = all.map((i) => cellOf(i, layout));
    expect(new Set(cells.map((c) => `${c.row},${c.col}`)).size).toBe(36);
    for (const i of all) expect(indexAt(cells[i]!.row, cells[i]!.col, layout)).toBe(i);
  });

  it('keeps distance, neighbours and knights symmetric', () => {
    for (const a of all) {
      for (const b of all) expect(distance(a, b, layout)).toBe(distance(b, a, layout));
      for (const b of neighbours(a, layout)) expect(neighbours(b, layout)).toContain(a);
      for (const b of knights(a, layout)) expect(knights(b, layout)).toContain(a);
    }
  });

  it('never puts a card on two of its own lines', () => {
    for (const i of all) {
      const { before, after, above, below, diagonals } = linesFrom(i, layout);
      const flat = [...before, ...after, ...above, ...below, ...Object.values(diagonals).flat()];
      expect(new Set(flat).size).toBe(flat.length);
      expect(flat).not.toContain(i);
    }
  });
});

describe('8x4+4 by hand', () => {
  it('centres the last four under columns 3 to 6', () => {
    expect(cellOf(0)).toEqual({ row: 0, col: 0 });
    expect(cellOf(31)).toEqual({ row: 3, col: 7 });
    expect(cellOf(32)).toEqual({ row: 4, col: 2 });
    expect(cellOf(35)).toEqual({ row: 4, col: 5 });
    expect(indexAt(4, 1)).toBeNull();
    expect(indexAt(4, 6)).toBeNull();
    expect(() => cellOf(36)).toThrow(RangeError);
  });

  it('finds the lines through position 11 (row 2, column 4)', () => {
    const l = linesFrom(11);
    expect(l.before).toEqual([8, 9, 10]);
    expect(l.after).toEqual([12, 13, 14, 15]);
    expect(l.above).toEqual([3]);
    expect(l.below).toEqual([19, 27, 33]);
    expect(l.diagonals).toEqual({ upLeft: [2], upRight: [4], downLeft: [18, 25], downRight: [20, 29] });
    expect(neighbours(11)).toEqual([2, 3, 4, 10, 12, 18, 19, 20]);
    expect(knights(11)).toEqual([1, 5, 17, 21, 26, 28]);
  });

  it('handles the edges and the short row', () => {
    expect(neighbours(0)).toEqual([1, 8, 9]);
    expect(knights(0)).toEqual([10, 17]);
    expect(neighbours(32)).toEqual([25, 26, 27, 33]);
    expect(linesFrom(32).above).toEqual([2, 10, 18, 26]);
    expect(linesFrom(24).below).toEqual([]);
  });

  it('measures Chebyshev distance and names the bands', () => {
    expect(distance(0, 31)).toBe(7);
    expect(distance(0, 9)).toBe(1);
    expect(distance(0, 18)).toBe(2);
    expect([0, 1, 2, 3, 7].map(band)).toEqual(['near', 'near', 'middle', 'far', 'far']);
  });

  it('gives corners, closing cards and houses', () => {
    expect(corners()).toEqual([0, 7, 24, 31]);
    expect(corners('9x4')).toEqual([0, 8, 27, 35]);
    expect(closingCards()).toEqual([32, 33, 34, 35]);
    expect(closingCards('9x4')).toEqual([]);
    expect(houseOf(0)).toBe(1);
    expect(houseOf(35)).toBe(36);
  });
});
