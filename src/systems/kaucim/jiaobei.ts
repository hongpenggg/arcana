import { flip } from '../../core/random.js';
import type { JiaobeiOutcome, KauCimResult, Rng } from '../../core/types.js';

export type Face = 'flat' | 'round';
export type Throw = NonNullable<KauCimResult['jiaobei']>[number];

/** Most throws kept with one lot. */
export const MAX_THROWS = 12;

export const outcomeOf = ([a, b]: [Face, Face]): JiaobeiOutcome => (a !== b ? 'sheng' : a === 'flat' ? 'xiao' : 'yin');

/** Two idealised blocks, each landing flat or round side up with equal chance. */
export function throwBlocks(rng: Rng): Throw {
  const face = (): Face => (flip(rng) ? 'flat' : 'round');
  const blocks: [Face, Face] = [face(), face()];
  return { blocks, outcome: outcomeOf(blocks) };
}

export const OUTCOMES: Record<JiaobeiOutcome, { name: string; chinese: string; faces: string; meaning: string; chance: string }> = {
  sheng: {
    name: 'shèng jiǎo',
    chinese: '聖筊',
    faces: 'one flat side up, one round',
    meaning: 'Yes',
    chance: '1 in 2',
  },
  xiao: {
    name: 'xiào jiǎo',
    chinese: '笑筊',
    faces: 'both flat sides up',
    meaning: 'Laughing: not settled, ask again or ask differently',
    chance: '1 in 4',
  },
  yin: {
    name: 'yīn jiǎo',
    chinese: '陰筊',
    faces: 'both round sides up',
    meaning: 'No',
    chance: '1 in 4',
  },
};

export const CUSTOMS_NOTE =
  'Customs differ. In some places one 聖筊 confirms a lot; in others three in a row are asked for. Names for the two unlike results also differ, and some accounts swap them. The chances given assume two ideal blocks; real blocks need not be even.';
