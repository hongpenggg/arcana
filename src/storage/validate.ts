/** Structural checks for stored and imported records. Results are checked by their engine. */
import { LIMITS } from '../core/limits.js';
import { isSeed } from '../core/random.js';
import { isSpread } from '../core/spread.js';
import type { ChatTurn, SystemId } from '../core/types.js';
import type { ProgressRecord, StoredSpread } from './db.js';

export { isSpread };

export type ResultValidator = (systemId: SystemId, result: unknown) => Promise<boolean>;

const SYSTEMS: readonly string[] = [
  'tarot',
  'lenormand',
  'iching',
  'omikuji',
  'kaucim',
  'geomancy',
  'runes',
];
const STYLES: readonly string[] = ['concise', 'detailed', 'reflective', 'practical', 'traditional'];
const FITS: readonly string[] = ['fitted', 'partly', 'did-not-fit'];

export const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

const isSystem = (v: unknown): v is SystemId => typeof v === 'string' && SYSTEMS.includes(v);
const isText = (v: unknown, max: number): v is string =>
  typeof v === 'string' && v.length <= max;
const optionalText = (v: unknown, max: number): boolean => v === undefined || isText(v, max);
const isIsoDate = (v: unknown): v is string =>
  typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(v) && !Number.isNaN(Date.parse(v));

export const isStoredSpread = (v: unknown): v is StoredSpread =>
  isSpread(v) && isIsoDate((v as { updatedAt?: unknown }).updatedAt);

export function isProgress(v: unknown): v is ProgressRecord {
  return (
    isRecord(v) &&
    isText(v.id, 100) &&
    v.id !== '' &&
    Number.isInteger(v.attempts) &&
    Number.isInteger(v.correct) &&
    typeof v.completed === 'boolean' &&
    isIsoDate(v.updatedAt) &&
    (v.data === undefined || isRecord(v.data))
  );
}

const isChat = (v: unknown): v is ChatTurn[] =>
  Array.isArray(v) &&
  v.length <= 200 &&
  v.every(
    (t: unknown) =>
      isRecord(t) && (t.role === 'user' || t.role === 'assistant') && isText(t.content, 20_000),
  );

function baseProblem(v: Record<string, unknown>): string | null {
  if (!isText(v.id, 100) || v.id === '') return 'missing id';
  if (!isIsoDate(v.createdAt) || !isIsoDate(v.updatedAt)) return 'bad date';
  if (!optionalText(v.question, LIMITS.question)) return 'bad question';
  if (!isText(v.notes, 50_000)) return 'bad notes';
  if (!Array.isArray(v.tags) || v.tags.length > 50 || !v.tags.every((t) => isText(t, 60))) {
    return 'bad tags';
  }
  const r = v.reflection;
  if (
    !isRecord(r) ||
    !['stoodOut', 'feeling', 'action', 'outcome'].every((k) => optionalText(r[k], 10_000)) ||
    !(r.fit === undefined || FITS.includes(r.fit as string))
  ) {
    return 'bad reflection';
  }
  return null;
}

async function resultProblem(
  systemId: unknown,
  result: unknown,
  seed: unknown,
  validate: ResultValidator,
): Promise<string | null> {
  if (!isSystem(systemId)) return 'unknown oracle system';
  if (!isSeed(seed)) return 'bad seed';
  if (!isRecord(result) || result.systemId !== systemId) return 'result does not match its system';
  return (await validate(systemId, result)) ? null : `invalid ${systemId} result`;
}

/** Null when the value is a usable entry, otherwise a short reason. */
export async function entryProblem(
  value: unknown,
  validate: ResultValidator,
): Promise<string | null> {
  if (!isRecord(value)) return 'not an entry';
  const base = baseProblem(value);
  if (base) return base;
  if (value.kind === 'reading') {
    if (!isText(value.method, 100)) return 'bad method';
    if (!optionalText(value.interpretation, 40_000)) return 'bad interpretation';
    if (value.style !== undefined && !STYLES.includes(value.style as string)) return 'bad style';
    if (value.conversation !== undefined && !isChat(value.conversation)) return 'bad conversation';
    if (value.dailyDate !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(String(value.dailyDate))) {
      return 'bad daily date';
    }
    return resultProblem(value.systemId, value.result, value.seed, validate);
  }
  if (value.kind === 'crossroads') {
    if (!isText(value.question, LIMITS.question)) return 'bad question';
    if (!optionalText(value.synthesis, 40_000)) return 'bad synthesis';
    const readings = value.readings;
    if (!Array.isArray(readings) || readings.length < 1 || readings.length > 7) {
      return 'bad readings';
    }
    for (const r of readings as unknown[]) {
      if (!isRecord(r) || !optionalText(r.interpretation, 40_000)) return 'bad reading';
      const problem = await resultProblem(r.systemId, r.result, r.seed, validate);
      if (problem) return problem;
    }
    return null;
  }
  return 'unknown entry kind';
}

