import type { OracleEngine, ResultOf, RunesResult } from '../../core/types.js';
import { shuffle, flip } from '../../core/random.js';
import { looksSameReversed, runeById, RUNES, type Rune } from './data.js';

export type Method = RunesResult['method'];

export interface RunesOptions {
  method: Method;
  reversals: boolean;
  /** Which places in the shuffled cloth the hand went to. Defaults to the first ones. */
  picks?: number[];
}

export const COUNTS: Record<Method, number> = { one: 1, three: 3, five: 5 };

export interface Position {
  name: string;
  description: string;
}

/** A modern layout convention chosen for this app, not an ancient one. */
export const POSITIONS: Record<Method, Position[]> = {
  one: [{ name: 'The matter', description: 'One focus for the question or the day.' }],
  three: [
    { name: 'Behind', description: 'What has led here.' },
    { name: 'Now', description: 'What is in play.' },
    { name: 'Ahead', description: 'Where it tends if nothing changes.' },
  ],
  five: [
    { name: 'Centre', description: 'The heart of the matter.' },
    { name: 'Behind', description: 'What has led here.' },
    { name: 'Ahead', description: 'Where it tends.' },
    { name: 'Help', description: 'What you can draw on.' },
    { name: 'Hindrance', description: 'What stands in the way.' },
  ],
};

export const METHOD_NAMES: Record<Method, string> = { one: 'One rune', three: 'Three runes', five: 'Five runes' };

export interface Stave {
  rune: Rune;
  reversed: boolean;
}

/** The cloth as the seed lays it: all 24 in shuffled order, each with its turn already settled. */
export function layCloth(reversals: boolean, rng: () => number): Stave[] {
  return shuffle(rng, RUNES).map((rune) => {
    const turned = flip(rng);
    return { rune, reversed: reversals && turned && !looksSameReversed(rune) };
  });
}

const plain = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const hasKeys = (record: Record<string, unknown>, keys: string[]) =>
  Object.keys(record).length === keys.length && keys.every((k) => Object.hasOwn(record, k));

function validate(value: unknown): value is ResultOf<'runes'> {
  if (!plain(value) || !hasKeys(value, ['systemId', 'method', 'reversalsEnabled', 'runes'])) return false;
  const { systemId, method, reversalsEnabled, runes } = value;
  if (systemId !== 'runes' || typeof method !== 'string' || !Object.hasOwn(COUNTS, method)) return false;
  if (typeof reversalsEnabled !== 'boolean' || !Array.isArray(runes) || runes.length !== COUNTS[method as Method]) return false;
  const seen = new Set<string>();
  for (let i = 0; i < runes.length; i++) {
    const entry: unknown = runes[i];
    if (!plain(entry) || !hasKeys(entry, ['runeId', 'reversed'])) return false;
    const { runeId, reversed } = entry;
    if (typeof runeId !== 'string' || typeof reversed !== 'boolean' || seen.has(runeId)) return false;
    const rune = runeById.get(runeId);
    if (!rune || (reversed && (!reversalsEnabled || looksSameReversed(rune)))) return false;
    seen.add(runeId);
  }
  return true;
}

const drawn = (result: ResultOf<'runes'>) =>
  result.runes.map((entry, i) => ({ rune: runeById.get(entry.runeId) as Rune, reversed: entry.reversed, position: POSITIONS[result.method][i] as Position }));

export const engine: OracleEngine<'runes', RunesOptions> = {
  systemId: 'runes',
  defaultOptions: () => ({ method: 'three', reversals: false }),
  generate: (options, rng) => {
    const cloth = layCloth(options.reversals, rng);
    const count = COUNTS[options.method];
    const picks = options.picks ?? Array.from({ length: count }, (_, i) => i);
    if (picks.length !== count || new Set(picks).size !== count || !picks.every((p) => cloth[p])) {
      throw new RangeError(`Choose ${count} different staves from the cloth.`);
    }
    return {
      systemId: 'runes',
      method: options.method,
      reversalsEnabled: options.reversals,
      runes: picks.map((p) => ({ runeId: (cloth[p] as Stave).rune.id, reversed: (cloth[p] as Stave).reversed })),
    };
  },
  validate,
  summarise: (result) => {
    const staves = drawn(result);
    const label = (s: (typeof staves)[number]) => `${s.rune.glyph} ${s.rune.name}${s.reversed ? ' reversed' : ''}`;
    return {
      headline: staves.map(label).join(', '),
      method: METHOD_NAMES[result.method],
      items: staves.map((s) => ({ label: s.position.name, value: label(s) })),
      searchText: ['runes', ...staves.map((s) => `${s.rune.id} ${s.rune.name} ${s.rune.meaning} ${s.rune.glyph}`)].join(' '),
    };
  },
  buildContext: (result) =>
    [
      'System: modern rune casting with the Elder Futhark. Runes were writing; no source explains how or whether they were cast for answers. Names are reconstructed Proto-Germanic (asterisk). The poems are medieval, later than the Elder Futhark. The divinatory reading and the positions are modern. Keep these layers distinct and add no runes.',
      `Method: ${METHOD_NAMES[result.method]}. Reversals: ${result.reversalsEnabled ? 'on (a modern convention)' : 'off'}.`,
      ...drawn(result).flatMap(({ rune, reversed, position }) => [
        '',
        `${position.name} (${position.description}) ${rune.glyph} ${rune.name}${reversed ? ', reversed' : ''}: name means ${rune.meaning}; transliterated ${rune.translit}.`,
        `Old English poem (${rune.oldEnglish.name}, tr. Dickins): "${rune.oldEnglish.quote}"`,
        rune.norwegian ? `Norwegian (${rune.norwegian.name}): "${rune.norwegian.quote}"` : 'Norwegian: no stanza for this rune.',
        rune.icelandic ? `Icelandic (${rune.icelandic.name}): "${rune.icelandic.quote}"` : 'Icelandic: no stanza for this rune.',
        `Evidence: ${rune.evidence}`,
        `Modern reading: ${reversed ? rune.modern.reversed : rune.modern.upright} (${rune.modern.keywords})`,
      ]),
    ].join('\n'),
};
