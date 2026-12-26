import { openDB } from 'idb';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  addEntry,
  clearAllData,
  closeArcanaDB,
  DB_NAME,
  DB_VERSION,
  deleteEntry,
  deleteSpread,
  exportData,
  getDailyEntry,
  getEntry,
  getPreferences,
  getProgress,
  importData,
  listDailyEntries,
  listEntries,
  listSpreads,
  localDate,
  markCompleted,
  migrations,
  openArcanaDB,
  PREFERENCES_KEY,
  recordAttempt,
  saveSpread,
  setPreferences,
  StorageError,
  toStorageError,
  updateEntry,
  type NewEntry,
} from './index.js';

const SEED = 'a'.repeat(32);
const valid = async () => true;

const reading = (over: Partial<NewEntry> = {}): NewEntry =>
  ({
    kind: 'reading',
    systemId: 'runes',
    method: 'one',
    seed: SEED,
    question: 'What about the garden?',
    result: {
      systemId: 'runes',
      method: 'one',
      reversalsEnabled: false,
      runes: [{ runeId: 'fehu', reversed: false }],
    },
    ...over,
  }) as NewEntry;

async function wipe() {
  await closeArcanaDB();
  await new Promise((resolve) => {
    indexedDB.deleteDatabase(DB_NAME).onsuccess = resolve;
  });
  localStorage.clear();
}

beforeEach(wipe);
afterEach(() => vi.useRealTimers());

describe('entries', () => {
  it('saves and reopens a reading after the connection closes', async () => {
    const saved = await addEntry(reading());
    await closeArcanaDB();
    expect(await getEntry(saved.id)).toEqual(saved);
    expect(saved).toMatchObject({ notes: '', tags: [], reflection: {} });
  });

  it('edits notes, advancing updatedAt, and deletes', async () => {
    const saved = await addEntry(reading());
    const edited = await updateEntry(saved.id, { notes: 'Planted beans.', tags: ['home'] });
    expect(edited.notes).toBe('Planted beans.');
    expect(Date.parse(edited.updatedAt)).toBeGreaterThan(Date.parse(saved.updatedAt));
    expect(edited.createdAt).toBe(saved.createdAt);
    await deleteEntry(saved.id);
    expect(await getEntry(saved.id)).toBeUndefined();
    await expect(updateEntry(saved.id, { notes: 'x' })).rejects.toMatchObject({ code: 'not_found' });
  });

  it('lists newest first and filters by words, system, tag and date', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 0, 1, 12));
    const first = await addEntry(reading({ tags: ['work'] }));
    vi.setSystemTime(new Date(2026, 1, 1, 12));
    const second = await addEntry(
      reading({ question: 'A new job?', reflection: { feeling: 'Hopeful' } }),
    );
    const ids = async (f: Parameters<typeof listEntries>[0]) =>
      (await listEntries(f)).map((e) => e.id);

    expect(await ids({})).toEqual([second.id, first.id]);
    expect(await ids({ query: 'garden' })).toEqual([first.id]);
    expect(await ids({ query: 'job hopeful' })).toEqual([second.id]);
    expect(await ids({ query: 'wealth', extraText: () => 'Fehu wealth' })).toHaveLength(2);
    expect(await ids({ tag: 'work' })).toEqual([first.id]);
    expect(await ids({ systemId: 'tarot' })).toEqual([]);
    expect(await ids({ from: '2026-01-15' })).toEqual([second.id]);
    expect(await ids({ to: '2026-01-15' })).toEqual([first.id]);
  });

  it('finds the daily draw by local date', async () => {
    const day = localDate(new Date(2026, 2, 5, 23, 59));
    expect(day).toBe('2026-03-05');
    const saved = await addEntry(reading({ dailyDate: day }));
    await addEntry(reading({ dailyDate: '2026-03-01' }));
    await addEntry(reading());
    expect((await getDailyEntry(day))?.id).toBe(saved.id);
    expect(await getDailyEntry(day, 'tarot')).toBeUndefined();
    expect(await getDailyEntry('2026-03-04')).toBeUndefined();
    expect((await listDailyEntries()).map((e) => e.dailyDate)).toEqual([day, '2026-03-01']);
  });
});

describe('spreads, progress and preferences', () => {
  const spread = {
    id: '',
    name: 'Two doors',
    description: '',
    positions: [{ name: 'Left', description: '' }],
  };

  it('keeps custom spreads and refuses invalid ones', async () => {
    const saved = await saveSpread(spread);
    expect(saved.id).toMatch(/^custom-/);
    expect(await listSpreads()).toEqual([saved]);
    await expect(saveSpread({ ...spread, positions: [] })).rejects.toBeInstanceOf(StorageError);
    await deleteSpread(saved.id);
    expect(await listSpreads()).toEqual([]);
  });

  it('counts quiz attempts and completion', async () => {
    await recordAttempt('quiz:a', true);
    await recordAttempt('quiz:a', false);
    await markCompleted('quiz:a');
    expect(await getProgress('quiz:a')).toMatchObject({ attempts: 2, correct: 1, completed: true });
  });

  it('keeps preferences and ignores corrupt values', () => {
    expect(getPreferences().style).toBe('detailed');
    setPreferences({ style: 'concise' });
    expect(getPreferences().style).toBe('concise');
    localStorage.setItem(PREFERENCES_KEY, '{"style":"shouting","skipAnimations":true}');
    expect(getPreferences()).toMatchObject({ style: 'detailed', skipAnimations: true });
    localStorage.setItem(PREFERENCES_KEY, 'not json');
    expect(getPreferences().style).toBe('detailed');
  });
});

describe('export, import and clear', () => {
  it('round-trips everything', async () => {
    const entry = await addEntry(reading());
    await saveSpread({ id: '', name: 'S', description: '', positions: [{ name: 'A', description: '' }] });
    await recordAttempt('quiz:a', true);
    const json = JSON.stringify(await exportData());
    await clearAllData();
    expect(await listEntries()).toEqual([]);

    const report = await importData(json, valid);
    expect(report.invalid).toEqual([]);
    expect(report.entries.added).toBe(1);
    expect(report.spreads.added).toBe(1);
    expect(report.progress.added).toBe(1);
    expect(await getEntry(entry.id)).toEqual(entry);
  });

  it('never overwrites a newer or equal copy, and does take a newer one', async () => {
    const entry = await addEntry(reading());
    const old = JSON.stringify(await exportData());
    await updateEntry(entry.id, { notes: 'newer' });
    expect((await importData(old, valid)).entries).toEqual({ added: 0, updated: 0, skipped: 1 });
    expect((await getEntry(entry.id))?.notes).toBe('newer');

    const file = await exportData();
    file.entries[0]!.notes = 'newest';
    file.entries[0]!.updatedAt = new Date(Date.now() + 60_000).toISOString();
    expect((await importData(JSON.stringify(file), valid)).entries.updated).toBe(1);
    expect((await getEntry(entry.id))?.notes).toBe('newest');
  });

  it('skips and reports invalid records, keeping the good ones', async () => {
    await addEntry(reading());
    const file = await exportData();
    const good = file.entries[0]!;
    const json = JSON.stringify({
      ...file,
      entries: [good, { ...good, id: 'b', createdAt: 'yesterday' }, { ...good, id: 'c', seed: '1' }, 7],
      spreads: [{ id: 'z' }],
    });
    await clearAllData();
    const report = await importData(json, valid);
    expect(report.entries.added).toBe(1);
    expect(report.invalid.map((i) => [i.store, i.index, i.reason])).toEqual([
      ['entries', 1, 'bad date'],
      ['entries', 2, 'bad seed'],
      ['entries', 3, 'not an entry'],
      ['spreads', 0, 'invalid spread'],
    ]);
  });

  it('rejects results the engine does not accept', async () => {
    await addEntry(reading());
    const json = JSON.stringify(await exportData());
    await clearAllData();
    const report = await importData(json, async () => false);
    expect(report.invalid[0]?.reason).toBe('invalid runes result');
    expect(await listEntries()).toEqual([]);
  });

  it.each([
    ['not JSON', '{'],
    ['another app', '{"app":"other","entries":[]}'],
    ['a future version', '{"app":"arcana-mystica","version":99,"entries":[]}'],
  ])('refuses %s', async (_label, json) => {
    await expect(importData(json, valid)).rejects.toMatchObject({ code: 'invalid' });
  });

  it('clearing removes preferences too', async () => {
    setPreferences({ style: 'concise' });
    await clearAllData();
    expect(localStorage.getItem(PREFERENCES_KEY)).toBeNull();
  });
});

describe('database versions and errors', () => {
  it('has one migration per version', () => {
    expect(migrations).toHaveLength(DB_VERSION);
  });

  it('keeps data when a later version adds a step', async () => {
    const saved = await addEntry(reading());
    await closeArcanaDB();
    const db = await openDB(DB_NAME, DB_VERSION + 1, {
      upgrade(d) {
        d.createObjectStore('later');
      },
    });
    expect(await db.get('entries', saved.id)).toEqual(saved);
    db.close();
  });

  it('reports a database newer than this code as blocked, then recovers', async () => {
    const newer = await openDB(DB_NAME, DB_VERSION + 1);
    newer.close();
    await expect(openArcanaDB()).rejects.toMatchObject({ code: 'blocked' });
    await wipe();
    await expect(listEntries()).resolves.toEqual([]);
  });

  it('reports missing IndexedDB as unavailable', async () => {
    vi.stubGlobal('indexedDB', undefined);
    await expect(addEntry(reading())).rejects.toMatchObject({ code: 'unavailable' });
    vi.unstubAllGlobals();
  });

  it('types quota and security errors', () => {
    expect(toStorageError(new DOMException('full', 'QuotaExceededError')).code).toBe('quota');
    expect(toStorageError(new DOMException('no', 'SecurityError')).code).toBe('unavailable');
    expect(toStorageError(new Error('odd')).code).toBe('unknown');
  });
});
