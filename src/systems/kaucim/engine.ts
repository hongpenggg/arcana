import { randomInt } from '../../core/random.js';
import type { KauCimResult, OracleEngine } from '../../core/types.js';
import { getCollection, getLot, guandi } from './data.js';
import { MAX_THROWS, OUTCOMES, outcomeOf, throwBlocks, type Face } from './jiaobei.js';
import type { Collection, Lot } from './types.js';

export interface KauCimOptions {
  collectionId: string;
  /** Moon-block throws to make after drawing. */
  throws?: number;
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

const onlyKeys = (v: Record<string, unknown>, keys: string[]): boolean => Object.keys(v).every((k) => keys.includes(k));

const isFace = (v: unknown): v is Face => v === 'flat' || v === 'round';

function isThrow(v: unknown): boolean {
  if (!isObject(v) || !onlyKeys(v, ['blocks', 'outcome'])) return false;
  const { blocks, outcome } = v;
  if (!Array.isArray(blocks) || blocks.length !== 2) return false;
  const [a, b] = blocks as unknown[];
  return isFace(a) && isFace(b) && outcome === outcomeOf([a, b]);
}

function validate(value: unknown): value is KauCimResult {
  if (!isObject(value) || !onlyKeys(value, ['systemId', 'collectionId', 'number', 'jiaobei'])) return false;
  const { systemId, collectionId, number, jiaobei } = value;
  if (systemId !== 'kaucim' || typeof collectionId !== 'string' || collectionId.length > 64) return false;
  if (typeof number !== 'number' || !getLot(collectionId, number)) return false;
  if (jiaobei === undefined) return true;
  return Array.isArray(jiaobei) && jiaobei.length >= 1 && jiaobei.length <= MAX_THROWS && Array.from(jiaobei).every(isThrow);
}

export function lookup(result: KauCimResult): { collection: Collection; lot: Lot } {
  const collection = getCollection(result.collectionId);
  const lot = getLot(result.collectionId, result.number);
  if (!collection || !lot) throw new RangeError('No such lot.');
  return { collection, lot };
}

const throwText = (result: KauCimResult): string =>
  (result.jiaobei ?? []).map((t) => `${OUTCOMES[t.outcome].chinese} (${OUTCOMES[t.outcome].faces})`).join(', ');

export const engine: OracleEngine<'kaucim', KauCimOptions> = {
  systemId: 'kaucim',

  defaultOptions: () => ({ collectionId: guandi.id }),

  generate(options, rng) {
    const collection = getCollection(options.collectionId);
    if (!collection) throw new RangeError('Unknown lot collection.');
    const lot = collection.lots[randomInt(rng, collection.lots.length)] as Lot;
    const result: KauCimResult = { systemId: 'kaucim', collectionId: collection.id, number: lot.number };
    const throws = Math.min(MAX_THROWS, options.throws ?? 0);
    if (throws > 0) result.jiaobei = Array.from({ length: throws }, () => throwBlocks(rng));
    return result;
  },

  validate,

  summarise(result) {
    const { collection, lot } = lookup(result);
    const value = `${lot.grade} ${lot.gradeEnglish}, ${lot.titleEnglish ?? lot.title}`;
    const thrown = throwText(result);
    return {
      headline: `Lot ${lot.number} of the ${collection.name}: ${lot.grade} ${lot.gradeEnglish}`,
      method: collection.name,
      items: [{ label: `Lot ${lot.number}`, value }, ...(thrown ? [{ label: 'Moon blocks', value: thrown }] : [])],
      searchText: ['kau cim', '求籤', collection.name, lot.number, lot.grade, lot.title, lot.titleEnglish ?? '', ...lot.verse, ...(lot.translation ?? [])].join(' '),
    };
  },

  buildContext(result) {
    const { collection, lot } = lookup(result);
    const documented = collection.kind === 'documented';
    const thrown = throwText(result);
    return [
      'System: kau cim (求籤), lot drawing with numbered sticks, a living temple practice.',
      `Collection: ${collection.name}${collection.nativeName ? ` (${collection.nativeName})` : ''}. ${collection.label}`,
      `Source text: ${collection.provenance.sourceText}`,
      `Lot ${lot.number} of ${collection.lots.length}. Grade: ${lot.grade} (${lot.gradeEnglish}).`,
      `${documented ? 'Story heading' : 'Title'}: ${lot.title}${lot.titleEnglish ? ` (${lot.titleEnglish})` : ''}`,
      `${documented ? 'Traditional verse' : 'Verse (modern, Arcana editorial)'}:\n${lot.verse.join('\n')}`,
      lot.translation ? `Arcana editorial translation (modern):\n${lot.translation.join('\n')}` : '',
      `Arcana editorial explanation (modern, not a temple reading): ${lot.explanation}`,
      lot.counsel ? `Counsel: ${lot.counsel}` : '',
      lot.prompt ? `Reflection prompt: ${lot.prompt}` : '',
      thrown ? `Moon blocks thrown in the app, in order: ${thrown}. Customs for reading them differ.` : 'No moon blocks were thrown.',
      'Do not speak as or for any deity, do not add verses, and be respectful of the living tradition.',
    ]
      .filter(Boolean)
      .join('\n');
  },
};
