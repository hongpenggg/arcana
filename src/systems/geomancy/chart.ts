/** The Shield Chart, the twelve houses and the four modes of perfection. All of it follows from 16 counts. */
import type { GeomanticPattern } from '../../core/types.js';
import { figureFor, type Figure } from './data.js';

export type NodeId = 'm1' | 'm2' | 'm3' | 'm4' | 'd1' | 'd2' | 'd3' | 'd4' | 'n1' | 'n2' | 'n3' | 'n4' | 'rw' | 'lw' | 'j' | 'r';

export const NODE_IDS: readonly NodeId[] = ['m1', 'm2', 'm3', 'm4', 'd1', 'd2', 'd3', 'd4', 'n1', 'n2', 'n3', 'n4', 'rw', 'lw', 'j', 'r'];

export const NODE_NAMES: Record<NodeId, string> = {
  m1: 'First Mother', m2: 'Second Mother', m3: 'Third Mother', m4: 'Fourth Mother',
  d1: 'First Daughter', d2: 'Second Daughter', d3: 'Third Daughter', d4: 'Fourth Daughter',
  n1: 'First Niece', n2: 'Second Niece', n3: 'Third Niece', n4: 'Fourth Niece',
  rw: 'Right Witness', lw: 'Left Witness', j: 'Judge', r: 'Reconciler',
};

export const NODE_ROLES: Record<'rw' | 'lw' | 'j' | 'r', string> = {
  rw: 'the querent’s side and what lies behind the matter',
  lw: 'the other side: what is asked about and where it leads',
  j: 'the answer to the question as a whole',
  r: 'how the outcome sits with the querent',
};

/** Which two figures are added to make each calculated node. Daughters are transposed instead. */
export const PARENTS: Partial<Record<NodeId, [NodeId, NodeId]>> = {
  n1: ['m1', 'm2'], n2: ['m3', 'm4'], n3: ['d1', 'd2'], n4: ['d3', 'd4'],
  rw: ['n1', 'n2'], lw: ['n3', 'n4'], j: ['rw', 'lw'], r: ['j', 'm1'],
};

export type Chart = Record<NodeId, Figure>;

export const parity = (points: number): 1 | 2 => (points % 2 === 0 ? 2 : 1);

export function addPatterns(a: GeomanticPattern, b: GeomanticPattern): GeomanticPattern {
  return a.map((n, i) => parity(n + (b[i] as number))) as GeomanticPattern;
}

export function mothersFrom(strokes: readonly number[]): GeomanticPattern[] {
  return [0, 1, 2, 3].map((m) => [0, 1, 2, 3].map((row) => parity(strokes[m * 4 + row] as number)) as GeomanticPattern);
}

/** Daughter k takes row k of the first, second, third and fourth Mother, in that order. */
export function daughtersFrom(mothers: readonly GeomanticPattern[]): GeomanticPattern[] {
  return [0, 1, 2, 3].map((k) => mothers.map((m) => m[k] as 1 | 2) as GeomanticPattern);
}

export function chartFromMothers(mothers: readonly GeomanticPattern[]): Chart {
  const patterns = {} as Record<NodeId, GeomanticPattern>;
  const daughters = daughtersFrom(mothers);
  for (let i = 0; i < 4; i++) {
    patterns[`m${i + 1}` as NodeId] = mothers[i] as GeomanticPattern;
    patterns[`d${i + 1}` as NodeId] = daughters[i] as GeomanticPattern;
  }
  for (const id of ['n1', 'n2', 'n3', 'n4', 'rw', 'lw', 'j', 'r'] as const) {
    const [a, b] = PARENTS[id] as [NodeId, NodeId];
    patterns[id] = addPatterns(patterns[a], patterns[b]);
  }
  return Object.fromEntries(NODE_IDS.map((id) => [id, figureFor(patterns[id])])) as Chart;
}

export const chartFromStrokes = (strokes: readonly number[]): Chart => chartFromMothers(mothersFrom(strokes));

export const points = (figure: Figure): number => figure.pattern.reduce<number>((sum, n) => sum + n, 0);

/* ---------- Houses ---------- */

/** Sequential filling: Mothers to houses 1-4, Daughters 5-8, Nieces 9-12. */
export const HOUSE_NODES: readonly NodeId[] = ['m1', 'm2', 'm3', 'm4', 'd1', 'd2', 'd3', 'd4', 'n1', 'n2', 'n3', 'n4'];

export const HOUSES: readonly { number: number; topic: string }[] = [
  'the querent: self, body, the life in question',
  'money and movable goods',
  'siblings, neighbours, short journeys',
  'home, parents, land, the end of a matter',
  'children, pleasure, creative work',
  'illness, service, small animals',
  'partners, marriage, open opponents',
  'death, inheritance, what is owed to others',
  'long journeys, learning, religion',
  'work, standing, those in authority',
  'friends, hopes, good fortune',
  'hidden enemies, confinement, sorrow',
].map((topic, i) => ({ number: i + 1, topic }));

export interface Perfection {
  mode: 'occupation' | 'conjunction' | 'mutation' | 'translation';
  detail: string;
}

const wrap = (house: number) => ((house - 1 + 12) % 12) + 1;
const beside = (house: number) => [wrap(house - 1), wrap(house + 1)];

/** Ways the first house (querent) and another house (quesited) are linked. Empty means denial. */
export function perfections(chart: Chart, quesited: number): Perfection[] {
  if (!Number.isInteger(quesited) || quesited < 2 || quesited > 12) return [];
  const at = (house: number) => chart[HOUSE_NODES[house - 1] as NodeId];
  const querent = at(1);
  const other = at(quesited);
  if (querent.id === other.id) {
    return [{ mode: 'occupation', detail: `${querent.name} holds both house 1 and house ${quesited}.` }];
  }
  const found: Perfection[] = [];
  const free = (house: number) => house !== 1 && house !== quesited;
  for (const h of beside(quesited).filter(free)) {
    if (at(h).id === querent.id) found.push({ mode: 'conjunction', detail: `The querent’s ${querent.name} passes to house ${h}, beside house ${quesited}.` });
  }
  for (const h of beside(1).filter(free)) {
    if (at(h).id === other.id) found.push({ mode: 'conjunction', detail: `The quesited’s ${other.name} passes to house ${h}, beside house 1.` });
  }
  for (let h = 1; h <= 12; h++) {
    const next = wrap(h + 1);
    if (!free(h) || !free(next)) continue;
    const pair = [at(h).id, at(next).id];
    if (pair.includes(querent.id) && pair.includes(other.id)) {
      found.push({ mode: 'mutation', detail: `${querent.name} and ${other.name} meet again in houses ${h} and ${next}.` });
    }
  }
  for (const a of beside(1).filter(free)) {
    for (const b of beside(quesited).filter(free)) {
      const carrier = at(a);
      if (a !== b && carrier.id === at(b).id && carrier.id !== querent.id && carrier.id !== other.id) {
        found.push({ mode: 'translation', detail: `${carrier.name} stands beside both significators, in houses ${a} and ${b}.` });
      }
    }
  }
  return found;
}
