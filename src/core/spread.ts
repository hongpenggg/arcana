/** Structural check for a spread, shared by storage, import and the server. */
import { LIMITS } from './limits.js';
import type { Spread } from './types.js';

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const isText = (v: unknown, max: number): v is string => typeof v === 'string' && v.length <= max;

export function isSpread(v: unknown): v is Spread {
  return (
    isRecord(v) &&
    isText(v.id, 100) &&
    v.id !== '' &&
    isText(v.name, LIMITS.spreadName) &&
    v.name.trim() !== '' &&
    isText(v.description, LIMITS.spreadDescription) &&
    (v.custom === undefined || typeof v.custom === 'boolean') &&
    Array.isArray(v.positions) &&
    v.positions.length >= 1 &&
    v.positions.length <= LIMITS.spreadPositions &&
    v.positions.every(
      (p: unknown) =>
        isRecord(p) &&
        isText(p.name, LIMITS.positionName) &&
        p.name.trim() !== '' &&
        isText(p.description, LIMITS.positionDescription) &&
        [p.x, p.y].every((n) => n === undefined || Number.isFinite(n)) &&
        (p.crossed === undefined || typeof p.crossed === 'boolean'),
    )
  );
}
