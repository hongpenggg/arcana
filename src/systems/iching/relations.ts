/** Line patterns: six characters, bottom line first, '1' solid and '0' broken. */
import type { LineValue } from '../../core/types.js';

export const isYang = (v: LineValue): boolean => v % 2 === 1;
export const isChanging = (v: LineValue): boolean => v === 6 || v === 9;

export const patternOf = (lines: readonly LineValue[]): string => lines.map((v) => (isYang(v) ? '1' : '0')).join('');

export const relatingPatternOf = (lines: readonly LineValue[]): string =>
  lines.map((v) => (isYang(v) !== isChanging(v) ? '1' : '0')).join('');

/** 1 to 6, bottom first. */
export const changingPositions = (lines: readonly LineValue[]): number[] =>
  lines.flatMap((v, i) => (isChanging(v) ? [i + 1] : []));

/** 綜卦: the hexagram turned upside down. */
export const inversePattern = (p: string): string => [...p].reverse().join('');
/** 錯卦: every line changed to its opposite. */
export const complementPattern = (p: string): string => [...p].map((c) => (c === '1' ? '0' : '1')).join('');
/** 互卦: lines 2 to 4 below, lines 3 to 5 above. */
export const nuclearPattern = (p: string): string => p.slice(1, 4) + p.slice(2, 5);
