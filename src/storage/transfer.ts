/** Export everything to JSON, import it back, or clear it. */
import type { GrimoireEntry } from '../core/types.js';
import { withDB, type ProgressRecord, type StoredSpread } from './db.js';
import { StorageError } from './errors.js';
import { getPreferences, resetPreferences, type Preferences } from './preferences.js';
import { entryProblem, isProgress, isRecord, isStoredSpread, type ResultValidator } from './validate.js';

export const EXPORT_VERSION = 1;

export interface ExportFile {
  app: 'arcana-mystica';
  version: number;
  exportedAt: string;
  entries: GrimoireEntry[];
  spreads: StoredSpread[];
  progress: ProgressRecord[];
  preferences: Preferences;
}

export interface ImportCounts {
  added: number;
  updated: number;
  /** Already here in the same or a newer form. */
  skipped: number;
}

export interface ImportReport {
  entries: ImportCounts;
  spreads: ImportCounts;
  progress: ImportCounts;
  invalid: { store: 'entries' | 'spreads' | 'progress'; index: number; reason: string }[];
}

export async function exportData(): Promise<ExportFile> {
  return withDB(async (db) => ({
    app: 'arcana-mystica' as const,
    version: EXPORT_VERSION,
    exportedAt: new Date().toISOString(),
    entries: await db.getAll('entries'),
    spreads: await db.getAll('spreads'),
    progress: await db.getAll('progress'),
    preferences: getPreferences(),
  }));
}

const engineValidator: ResultValidator = async (systemId, result) => {
  const { loadEngineFor } = await import('../registry.js');
  return (await loadEngineFor(systemId)).validate(result);
};

type StoreName = 'entries' | 'spreads' | 'progress';
type Item = { id: string; updatedAt: string };

async function merge(store: StoreName, items: Item[], counts: ImportCounts): Promise<void> {
  await withDB(async (db) => {
    const tx = db.transaction(store, 'readwrite');
    for (const item of items) {
      const current = await tx.store.get(item.id);
      if (current && Date.parse(current.updatedAt) >= Date.parse(item.updatedAt)) {
        counts.skipped += 1;
        continue;
      }
      // Each item was checked against its own store's validator before this point.
      await tx.store.put(item as GrimoireEntry & StoredSpread & ProgressRecord);
      counts[current ? 'updated' : 'added'] += 1;
    }
    await tx.done;
  });
}

/**
 * Takes the text of an export file. Invalid records are skipped and reported; a record is
 * only replaced by a strictly newer copy. Preferences in the file are not applied.
 */
export async function importData(
  json: string,
  validateResult: ResultValidator = engineValidator,
): Promise<ImportReport> {
  let file: unknown;
  try {
    file = JSON.parse(json);
  } catch (error) {
    throw new StorageError('invalid', 'The file is not JSON.', { cause: error });
  }
  if (!isRecord(file) || file.app !== 'arcana-mystica' || !Array.isArray(file.entries)) {
    throw new StorageError('invalid', 'The file is not an Arcana export.');
  }
  if (typeof file.version !== 'number' || file.version > EXPORT_VERSION) {
    throw new StorageError('invalid', 'The file comes from a newer version of Arcana.');
  }

  const counts = (): ImportCounts => ({ added: 0, updated: 0, skipped: 0 });
  const report: ImportReport = {
    entries: counts(),
    spreads: counts(),
    progress: counts(),
    invalid: [],
  };
  const checks: Record<StoreName, (v: unknown) => Promise<string | null>> = {
    entries: (v) => entryProblem(v, validateResult),
    spreads: async (v) => (isStoredSpread(v) ? null : 'invalid spread'),
    progress: async (v) => (isProgress(v) ? null : 'invalid progress record'),
  };

  for (const store of ['entries', 'spreads', 'progress'] as const) {
    const list: unknown[] = Array.isArray(file[store]) ? (file[store] as unknown[]) : [];
    const good: Item[] = [];
    for (const [index, value] of list.entries()) {
      const reason = await checks[store](value);
      if (reason) report.invalid.push({ store, index, reason });
      else good.push(value as Item);
    }
    await merge(store, good, report[store]);
  }
  return report;
}

/** Removes every entry, spread, progress record and preference. */
export async function clearAllData(): Promise<void> {
  await withDB(async (db) => {
    const tx = db.transaction(['entries', 'spreads', 'progress'], 'readwrite');
    await Promise.all([
      tx.objectStore('entries').clear(),
      tx.objectStore('spreads').clear(),
      tx.objectStore('progress').clear(),
      tx.done,
    ]);
  });
  resetPreferences();
}
