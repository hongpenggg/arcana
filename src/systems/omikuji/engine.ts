import { randomInt } from '../../core/random.js';
import type { OracleEngine, OmikujiResult } from '../../core/types.js';
import { CATEGORIES, getCollection, getSlip, arcanaModern } from './data.js';
import type { Collection, Rank, Slip } from './types.js';

export interface OmikujiOptions {
  collectionId: string;
}

const KEYS = ['systemId', 'collectionId', 'number'];

function validate(value: unknown): value is OmikujiResult {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const v = value as Record<string, unknown>;
  const keys = Object.keys(v);
  if (keys.length !== KEYS.length || !KEYS.every((k) => Object.hasOwn(v, k))) return false;
  if (v.systemId !== 'omikuji' || typeof v.collectionId !== 'string' || v.collectionId.length > 64) return false;
  if (typeof v.number !== 'number' || !Number.isInteger(v.number)) return false;
  return getSlip(v.collectionId, v.number) !== undefined;
}

export interface Drawn {
  collection: Collection;
  slip: Slip;
  rank: Rank;
}

export function lookup(result: OmikujiResult): Drawn {
  const collection = getCollection(result.collectionId);
  const slip = getSlip(result.collectionId, result.number);
  const rank = collection?.ranks.find((r) => r.id === slip?.rank);
  if (!collection || !slip || !rank) throw new RangeError('No such omikuji slip.');
  return { collection, slip, rank };
}

export const engine: OracleEngine<'omikuji', OmikujiOptions> = {
  systemId: 'omikuji',

  defaultOptions: () => ({ collectionId: arcanaModern.id }),

  generate(options, rng) {
    const collection = getCollection(options.collectionId);
    if (!collection) throw new RangeError('Unknown omikuji collection.');
    const slip = collection.slips[randomInt(rng, collection.slips.length)] as Slip;
    return { systemId: 'omikuji', collectionId: collection.id, number: slip.number };
  },

  validate,

  summarise(result) {
    const { collection, slip, rank } = lookup(result);
    const rankText = `${rank.kanji} ${rank.romaji}, ${rank.english}`;
    return {
      headline: `Omikuji number ${slip.number}: ${rankText}`,
      method: collection.name,
      items: [{ label: `Slip ${slip.number}`, value: rankText }],
      searchText: ['omikuji', slip.number, rank.kanji, rank.romaji, rank.english, ...slip.verse].join(' '),
    };
  },

  buildContext(result) {
    const { collection, slip, rank } = lookup(result);
    return [
      'System: omikuji, a paper fortune slip drawn by number at Japanese temples and shrines.',
      `Collection: ${collection.name}. ${collection.provenance}`,
      'Everything below is modern text written for this app. Do not attribute it to a shrine, temple or deity, and do not invent Japanese poems.',
      `Slip number ${slip.number}. Rank: ${rank.kanji} (${rank.romaji}, ${rank.english}).`,
      `Rank order in this collection, best first: ${collection.ranks.map((r) => r.kanji).join(', ')}. Order differs between real institutions.`,
      `Verse:\n${slip.verse.join('\n')}`,
      `Overall: ${slip.overall}`,
      ...CATEGORIES.map((c) => `${c.kanji} ${c.english}: ${slip.advice[c.id]}`),
      `Reflection prompt: ${slip.prompt}`,
      'Customs: a slip may be kept, or tied at a rack provided by the temple or shrine, often when the fortune is bad.',
      'Health notes are not medical advice.',
    ].join('\n');
  },
};
