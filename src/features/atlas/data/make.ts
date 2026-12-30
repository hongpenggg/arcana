/** Shorthand for writing entries. */
import type { SystemId } from '../../../core/types.js';
import { wikiId } from './sources.js';
import type { Connection, TraditionId, View } from './types.js';

export const v = (tradition: TraditionId, text: string, sourceIds: string[], disputed?: string): View =>
  disputed ? { tradition, text, sourceIds, disputed } : { tradition, text, sourceIds };

export const c = (systemId: SystemId, entryId: string | number, note: string): Connection => ({
  systemId,
  entryId: String(entryId),
  note,
});

/** Wikipedia articles, by title; each is registered in sources.ts. */
export const wp = (...titles: string[]): string[] => titles.map(wikiId);

export const W = ['tarot-waite-key'];
export const LEN = ['len-editorial'];
export const RUNE = ['rune-dickins', 'rune-editorial'];
export const GEO = ['geo-editorial', 'geo-agrippa'];
export const KJV = ['atlas-bible'];
export const KJ = ['atlas-kojiki'];
export const SG = ['atlas-shuogua'];
export const HS = ['atlas-hesiod'];
