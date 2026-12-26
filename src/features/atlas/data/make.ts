/** Shorthand for writing entries. */
import type { SystemId } from '../../../core/types.js';
import type { Connection, TraditionId, View } from './types.js';

export const v = (tradition: TraditionId, text: string, sourceIds: string[], disputed?: string): View =>
  disputed ? { tradition, text, sourceIds, disputed } : { tradition, text, sourceIds };

export const c = (systemId: SystemId, entryId: string | number, note: string): Connection => ({
  systemId,
  entryId: String(entryId),
  note,
});

export const W = ['core-waite-key'];
export const LEN = ['len-editorial'];
export const RUNE = ['rune-dickins', 'rune-editorial'];
export const GEO = ['geo-editorial', 'geo-agrippa'];
export const BG = ['atlas-black-green'];
export const WK = ['atlas-wilkinson'];
export const EB = ['atlas-eberhard'];
export const FG = ['atlas-ferguson', 'atlas-bible'];
export const HL = ['atlas-hall'];
export const KJ = ['atlas-kojiki'];
export const IC = ['atlas-legge'];
