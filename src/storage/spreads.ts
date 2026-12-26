/** The user's own spreads. */
import type { Spread } from '../core/types.js';
import { withDB, type StoredSpread } from './db.js';
import { StorageError } from './errors.js';
import { isSpread } from './validate.js';

/** Sorted by name. */
export async function listSpreads(): Promise<StoredSpread[]> {
  const all = await withDB((db) => db.getAll('spreads'));
  return all.sort((a, b) => a.name.localeCompare(b.name));
}

export function getSpread(id: string): Promise<StoredSpread | undefined> {
  return withDB((db) => db.get('spreads', id));
}

/** Creates or replaces. Pass an empty id for a new spread. */
export async function saveSpread(spread: Spread): Promise<StoredSpread> {
  const stored: StoredSpread = {
    ...spread,
    id: spread.id || `custom-${crypto.randomUUID()}`,
    custom: true,
    updatedAt: new Date().toISOString(),
  };
  if (!isSpread(stored)) {
    throw new StorageError('invalid', 'A spread needs a name and at least one named position.');
  }
  await withDB((db) => db.put('spreads', stored));
  return stored;
}

export function deleteSpread(id: string): Promise<void> {
  return withDB((db) => db.delete('spreads', id));
}
