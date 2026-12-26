/** Reading cards together: curated pairs, transparent composition, and line structure. */
import { CARDS, getCard } from './data.js';
import { PAIR_LINES } from './pairs.js';
import { THEMES, type Theme } from './types.js';

export interface CuratedPair {
  pair: [number, number];
  /** True when the reading applies only in this order. */
  ordered: boolean;
  meaning: string;
  theme: Theme;
  source: 'curated';
}

export interface PairReading {
  /** In the order the cards lie. */
  pair: [number, number];
  ordered: boolean;
  meaning: string;
  theme: Theme;
  source: 'curated' | 'composed';
}

function parse(line: string): CuratedPair {
  const match = /^(\d+)([+>])(\d+)\|(\w+)\|(.+)$/.exec(line);
  if (!match || !(match[4]! in THEMES)) throw new Error(`Bad pair line: ${line}`);
  return {
    pair: [Number(match[1]), Number(match[3])],
    ordered: match[2] === '>',
    theme: match[4] as Theme,
    meaning: match[5]!,
    source: 'curated',
  };
}

export const CURATED_PAIRS: readonly CuratedPair[] = PAIR_LINES.trim().split('\n').map(parse);

const curatedIndex = new Map<string, CuratedPair>();
for (const entry of CURATED_PAIRS) {
  const [a, b] = entry.pair;
  curatedIndex.set(`${a}-${b}`, entry);
  if (!entry.ordered) curatedIndex.set(`${b}-${a}`, entry);
}

const capitalise = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

/** Noun + modifier: the second card describes the first. */
export function composePhrase(a: number, b: number): string {
  const subject = getCard(a).noun.replace(/^(a|an|the) /, '');
  return `${capitalise(getCard(b).modifier)} ${subject}`;
}

export function readPair(a: number, b: number): PairReading {
  const curated = curatedIndex.get(`${a}-${b}`);
  if (curated) return { pair: [a, b], ordered: curated.ordered, meaning: curated.meaning, theme: curated.theme, source: 'curated' };
  return {
    pair: [a, b],
    ordered: true,
    meaning: `${composePhrase(a, b)}: ${getCard(b).name} describes ${getCard(a).name}.`,
    theme: getCard(a).themes[0],
    source: 'composed',
  };
}

export function adjacentPairs(cards: readonly number[]): PairReading[] {
  return cards.slice(1).map((card, i) => readPair(cards[i]!, card));
}

/** The middle card of an odd-length line. */
export function focusIndex(length: number): number | null {
  return length >= 3 && length % 2 === 1 ? (length - 1) / 2 : null;
}

/** Pairs equidistant from the centre, outermost first. Used in lines of five or more. */
export function mirroredPairs(cards: readonly number[]): { positions: [number, number]; reading: PairReading }[] {
  if (cards.length < 5) return [];
  return Array.from({ length: Math.floor(cards.length / 2) }, (_, i) => {
    const j = cards.length - 1 - i;
    return { positions: [i, j] as [number, number], reading: readPair(cards[i]!, cards[j]!) };
  }).filter(({ positions: [i, j] }) => j - i > 1);
}

export interface Balance {
  favourable: number;
  unfavourable: number;
  neutral: number;
  mixed: number;
  /** Plain statement of which way the line leans. */
  leaning: 'favourable' | 'unfavourable' | 'even';
}

export function polarityBalance(cards: readonly number[]): Balance {
  const count = { favourable: 0, unfavourable: 0, neutral: 0, mixed: 0 };
  for (const n of cards) count[getCard(n).polarity] += 1;
  const leaning =
    count.favourable > count.unfavourable ? 'favourable' : count.unfavourable > count.favourable ? 'unfavourable' : 'even';
  return { ...count, leaning };
}

/** Themes carried by two or more cards, most frequent first. */
export function repeatedThemes(cards: readonly number[]): { theme: Theme; label: string; cards: number[] }[] {
  const byTheme = new Map<Theme, number[]>();
  for (const n of cards) {
    for (const theme of getCard(n).themes) byTheme.set(theme, [...(byTheme.get(theme) ?? []), n]);
  }
  return [...byTheme]
    .filter(([, members]) => members.length > 1)
    .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
    .map(([theme, members]) => ({ theme, label: THEMES[theme], cards: members }));
}

/** Curated pairs that involve one card, for its encyclopedia page. */
export function curatedFor(n: number): CuratedPair[] {
  return CURATED_PAIRS.filter((p) => p.pair.includes(n));
}

/** Every other card, composed or curated, read after this one. */
export function allPairsFrom(n: number): PairReading[] {
  return CARDS.filter((c) => c.n !== n).map((c) => readPair(n, c.n));
}
