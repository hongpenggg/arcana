/** Which texts a cast points to: the common modern approach, and Zhu Xi's rules. */
import type { IChingResult } from '../../core/types.js';
import { hexagram, hexagramByLines, type Hexagram } from './data.js';
import { changingPositions, patternOf, relatingPatternOf } from './relations.js';

export interface Cast {
  primary: Hexagram;
  /** Absent when no line changes. */
  relating?: Hexagram;
  /** 1 to 6, bottom first. */
  changing: number[];
}

export function readCast(result: Pick<IChingResult, 'lines'>): Cast {
  const primary = hexagramByLines(patternOf(result.lines));
  const changing = changingPositions(result.lines);
  const relating = changing.length ? hexagramByLines(relatingPatternOf(result.lines)) : undefined;
  return { primary, relating, changing };
}

/** 用九 and 用六 are read when every line of hexagram 1 or 2 changes. */
export const usesExtraLine = (cast: Cast): boolean => cast.changing.length === 6 && cast.primary.number <= 2;

export interface Passage {
  hexagram: number;
  /** A line 1 to 6, the judgment, or the extra text of hexagrams 1 and 2. */
  part: 'judgment' | 'extra' | number;
  /** The one Zhu Xi treats as carrying most weight. */
  chief: boolean;
}

export interface Emphasis {
  rule: string;
  passages: Passage[];
}

/**
 * 易學啟蒙, chapter four (考變占). One convention among several; the usual modern practice is
 * to read the judgment, every changing line, and then the relating hexagram.
 */
export function zhuXiEmphasis(result: Pick<IChingResult, 'lines'>): Emphasis {
  const cast = readCast(result);
  const { primary, changing } = cast;
  const relating = cast.relating ?? primary;
  const p = (part: Passage['part'], chief = false, h: Hexagram = primary): Passage => ({ hexagram: h.number, part, chief });
  const unchanged = [1, 2, 3, 4, 5, 6].filter((n) => !changing.includes(n));
  switch (changing.length) {
    case 0:
      return {
        rule: 'No line changes: read the judgment. The lower trigram stands for your own side, the upper for what you face.',
        passages: [p('judgment', true)],
      };
    case 1:
      return { rule: 'One line changes: read that line.', passages: [p(changing[0]!, true)] };
    case 2:
      return {
        rule: 'Two lines change: read both, giving more weight to the upper one.',
        passages: [p(changing[0]!), p(changing[1]!, true)],
      };
    case 3: {
      const firstMoves = changing.includes(1);
      return {
        rule: `Three lines change: read both judgments. ${
          firstMoves ? 'The first line is among them, so the first hexagram leads.' : 'The first line stays, so the second hexagram leads.'
        }`,
        passages: [p('judgment', firstMoves), p('judgment', !firstMoves, relating)],
      };
    }
    case 4:
      return {
        rule: 'Four lines change: read the two lines that stay, in the second hexagram, giving more weight to the lower one.',
        passages: [p(unchanged[0]!, true, relating), p(unchanged[1]!, false, relating)],
      };
    case 5:
      return {
        rule: 'Five lines change: read the one line that stays, in the second hexagram.',
        passages: [p(unchanged[0]!, true, relating)],
      };
    default:
      return usesExtraLine(cast)
        ? {
            rule: `All six lines of ${hexagram(primary.number).traditional} change: read the extra line kept for this case.`,
            passages: [p('extra', true)],
          }
        : {
            rule: 'All six lines change: read the judgment of the second hexagram.',
            passages: [p('judgment', true, relating)],
          };
  }
}

const POSITION = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Top'];
export const lineName = (position: number): string => `${POSITION[position - 1]} line`;

/** The traditional title of a line: 初九, 六二, 上六 and so on. */
export function lineLabel(position: number, yang: boolean): string {
  const n = yang ? '九' : '六';
  if (position === 1) return `初${n}`;
  if (position === 6) return `上${n}`;
  return `${n}${'二三四五'[position - 2]}`;
}
