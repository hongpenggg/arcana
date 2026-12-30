/** Grimoire entries: create, read, update, delete, search and daily lookup. */
import type { CrossroadsSession, GrimoireEntry, ReadingSession, SystemId } from '../core/types.js';
import { withDB } from './db.js';
import { StorageError } from './errors.js';

/** Fields the repository fills in. */
type Managed = 'id' | 'createdAt' | 'updatedAt' | 'notes' | 'tags' | 'reflection';

export type NewEntry =
  | (Omit<ReadingSession, Managed> & Partial<Pick<ReadingSession, 'notes' | 'tags' | 'reflection'>>)
  | (Omit<CrossroadsSession, Managed> &
      Partial<Pick<CrossroadsSession, 'notes' | 'tags' | 'reflection'>>);

export type EntryPatch = Partial<
  Pick<ReadingSession, 'notes' | 'tags' | 'reflection' | 'interpretation' | 'style' | 'conversation'> &
    Pick<CrossroadsSession, 'synthesis' | 'readings'>
>;

export interface EntryFilter {
  /** Every word must appear somewhere in the entry. */
  query?: string;
  systemId?: SystemId;
  kind?: GrimoireEntry['kind'];
  tag?: string;
  /** Inclusive local dates, YYYY-MM-DD. */
  from?: string;
  to?: string;
  /** Extra searchable words, such as engine.summarise(result).searchText. */
  extraText?: (entry: GrimoireEntry) => string;
}

/** Local calendar date, YYYY-MM-DD. */
export function localDate(date: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export async function addEntry(input: NewEntry): Promise<GrimoireEntry> {
  const now = new Date().toISOString();
  const entry = {
    notes: '',
    tags: [],
    reflection: {},
    ...input,
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
  } as GrimoireEntry;
  await withDB((db) => db.add('entries', entry));
  return entry;
}

/**
 * Saves today's draw, unless that date already has one for the system, in which case the
 * saved one is returned. One transaction, so two tabs cannot both save.
 */
export function addDailyEntry(
  input: Omit<ReadingSession, Managed> & { dailyDate: string },
): Promise<ReadingSession> {
  return withDB(async (db) => {
    const tx = db.transaction('entries', 'readwrite');
    const found = (await tx.store.index('dailyDate').getAll(input.dailyDate)) as ReadingSession[];
    const existing = found.find((e) => e.systemId === input.systemId);
    if (existing) return existing;
    const now = new Date().toISOString();
    const entry: ReadingSession = {
      notes: '',
      tags: [],
      reflection: {},
      ...input,
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
    };
    await tx.store.add(entry);
    await tx.done;
    return entry;
  });
}

export function getEntry(id: string): Promise<GrimoireEntry | undefined> {
  return withDB((db) => db.get('entries', id));
}

export async function updateEntry(id: string, patch: EntryPatch): Promise<GrimoireEntry> {
  return withDB(async (db) => {
    const tx = db.transaction('entries', 'readwrite');
    const current = await tx.store.get(id);
    if (!current) throw new StorageError('not_found');
    // updatedAt always moves forward so that import can tell which copy is newer.
    const updatedAt = new Date(
      Math.max(Date.now(), Date.parse(current.updatedAt) + 1),
    ).toISOString();
    const next = { ...current, ...patch, updatedAt } as GrimoireEntry;
    await tx.store.put(next);
    await tx.done;
    return next;
  });
}

export function deleteEntry(id: string): Promise<void> {
  return withDB((db) => db.delete('entries', id));
}

const systemsOf = (entry: GrimoireEntry): SystemId[] =>
  entry.kind === 'reading' ? [entry.systemId] : entry.readings.map((r) => r.systemId);

function textOf(entry: GrimoireEntry): string {
  const parts: (string | undefined)[] = [
    entry.question,
    entry.notes,
    ...entry.tags,
    ...systemsOf(entry),
    entry.reflection.stoodOut,
    entry.reflection.feeling,
    entry.reflection.action,
    entry.reflection.outcome,
  ];
  if (entry.kind === 'reading') {
    parts.push(entry.method, entry.interpretation);
    parts.push(...(entry.conversation ?? []).map((t) => t.content));
  } else {
    parts.push(entry.synthesis, ...entry.readings.map((r) => r.interpretation));
  }
  return parts.filter(Boolean).join('\n');
}

function matches(entry: GrimoireEntry, f: EntryFilter): boolean {
  if (f.kind && entry.kind !== f.kind) return false;
  if (f.systemId && !systemsOf(entry).includes(f.systemId)) return false;
  if (f.tag && !entry.tags.includes(f.tag)) return false;
  const day = localDate(new Date(entry.createdAt));
  if (f.from && day < f.from) return false;
  if (f.to && day > f.to) return false;
  const words = f.query?.toLocaleLowerCase().split(/\s+/).filter(Boolean) ?? [];
  if (words.length === 0) return true;
  const text = `${textOf(entry)}\n${f.extraText?.(entry) ?? ''}`.toLocaleLowerCase();
  return words.every((w) => text.includes(w));
}

/** Newest first. */
export async function listEntries(filter: EntryFilter = {}): Promise<GrimoireEntry[]> {
  const all = await withDB((db) => db.getAllFromIndex('entries', 'createdAt'));
  return all.reverse().filter((e) => matches(e, filter));
}

/** Saved daily draws, newest date first. */
export async function listDailyEntries(): Promise<ReadingSession[]> {
  const found = await withDB((db) => db.getAllFromIndex('entries', 'dailyDate'));
  return (found as ReadingSession[]).reverse();
}

export async function getDailyEntry(
  date: string = localDate(),
  systemId?: SystemId,
): Promise<ReadingSession | undefined> {
  const found = (await withDB((db) =>
    db.getAllFromIndex('entries', 'dailyDate', date),
  )) as ReadingSession[];
  return found.find((e) => !systemId || e.systemId === systemId);
}
