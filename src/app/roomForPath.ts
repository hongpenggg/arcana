import type { RoomId } from '../core/types.js';
import { isSystemId } from '../registry.js';

/** The palette the shell takes on for a given address. */
export function roomForPath(pathname: string): RoomId {
  const [first, second] = pathname.split('/').filter(Boolean);
  if ((first === 'oracles' || first === 'encyclopedia') && isSystemId(second)) return second;
  if (first === 'spreads') return 'tarot';
  if (first === 'atlas') return 'atlas';
  if (first === 'learn') return second === 'history' || second === 'tarocchi' ? 'games' : 'atlas';
  return 'sanctuary';
}
