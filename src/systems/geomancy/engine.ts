import type { OracleEngine, ResultOf, Rng } from '../../core/types.js';
import { randomInt } from '../../core/random.js';
import { chartFromStrokes, mothersFrom, HOUSES, HOUSE_NODES, NODE_IDS, NODE_NAMES, NODE_ROLES, perfections, points, type NodeId } from './chart.js';
import { figureFor, inverseOf, reverseOf } from './data.js';

export const MIN_POINTS = 5;
export const MAX_POINTS = 20;
export const LINE_COUNT = 16;

export type GeomancyOptions = Record<string, never>;

/** 5 to 20 holds eight even and eight odd numbers, so each line is odd or even with equal chance. */
export function strikeLine(rng: Rng): number {
  return MIN_POINTS + randomInt(rng, MAX_POINTS - MIN_POINTS + 1);
}

function validate(value: unknown): value is ResultOf<'geomancy'> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  const keys = Object.keys(record);
  if (keys.length !== 2 || !keys.includes('systemId') || !keys.includes('strokes')) return false;
  const { systemId, strokes } = record;
  if (systemId !== 'geomancy' || !Array.isArray(strokes) || strokes.length !== LINE_COUNT) return false;
  // Indexing by position also rejects holes, which every() would skip.
  for (let i = 0; i < LINE_COUNT; i++) {
    const n: unknown = strokes[i];
    if (typeof n !== 'number' || !Number.isInteger(n) || n < MIN_POINTS || n > MAX_POINTS) return false;
  }
  return true;
}

const MAIN: NodeId[] = ['rw', 'lw', 'j', 'r'];

export const engine: OracleEngine<'geomancy', GeomancyOptions> = {
  systemId: 'geomancy',
  defaultOptions: () => ({}),
  generate: (_options, rng) => ({ systemId: 'geomancy', strokes: Array.from({ length: LINE_COUNT }, () => strikeLine(rng)) }),
  validate,
  summarise: (result) => {
    const chart = chartFromStrokes(result.strokes);
    return {
      headline: `Judge ${chart.j.name}, from ${chart.rw.name} and ${chart.lw.name}`,
      method: 'Shield chart',
      items: NODE_IDS.map((id) => ({ label: NODE_NAMES[id], value: chart[id].name })),
      searchText: ['geomancy', ...NODE_IDS.map((id) => `${chart[id].name} ${chart[id].english}`)].join(' '),
    };
  },
  buildContext: (result) => {
    const chart = chartFromStrokes(result.strokes);
    const figures = [...new Set(NODE_IDS.map((id) => chart[id]))];
    const lines = [
      'System: Western geomancy (Latin European shield chart, descended from Arabic ʿilm al-raml). The figures below were calculated, not chosen. Figure meanings are a modern editorial summary of the European tradition; do not add figures or change positions.',
      `Mothers from the parity of 16 lines of points (patterns head to feet, 1 = one point, 2 = two): ${mothersFrom(result.strokes).map((m) => figureFor(m).name).join(', ')}.`,
      '',
      'Shield chart:',
      ...NODE_IDS.map((id) => `- ${NODE_NAMES[id]}: ${chart[id].name} (${chart[id].pattern.join('')})`),
      '',
      'Roles:',
      ...MAIN.map((id) => `- ${NODE_NAMES[id]} ${chart[id].name}: ${NODE_ROLES[id as 'rw' | 'lw' | 'j' | 'r']}.`),
      `The Judge always has an even number of points (here ${points(chart.j)}). The Reconciler is Judge plus First Mother.`,
      '',
      'Figures present:',
      ...figures.map((g) => {
        const full = MAIN.some((id) => chart[id].id === g.id);
        const base = `- ${g.name} (${g.english}): ${g.keywords}; ${g.planet}; ${g.element}; ${g.stability}; sign ${g.signModern} in modern handbooks; inverse ${inverseOf(g).name}, reverse ${reverseOf(g).name}.`;
        return full ? `${base} ${g.meaning}` : base;
      }),
      '',
      'House chart (one documented convention: Mothers fill houses 1-4, Daughters 5-8, Nieces 9-12; some authors instead start on the angular houses):',
      ...HOUSES.map((h) => `- ${h.number} (${h.topic}): ${chart[HOUSE_NODES[h.number - 1] as NodeId].name}`),
      '',
      'Perfection between house 1 (querent) and each other house; houses not listed show denial. Use only the house that fits the question:',
      ...HOUSES.slice(1).flatMap((h) => {
        const modes = [...new Set(perfections(chart, h.number).map((p) => p.mode))];
        return modes.length ? [`- house ${h.number}: ${modes.join(', ')}`] : [];
      }),
    ];
    return lines.join('\n');
  },
};
