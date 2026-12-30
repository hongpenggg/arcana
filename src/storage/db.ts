import { openDB, type DBSchema, type IDBPDatabase, type IDBPTransaction, type StoreNames } from 'idb';
import type { GrimoireEntry, Spread } from '../core/types.js';
import { StorageError, toStorageError } from './errors.js';

export interface StoredSpread extends Spread {
  updatedAt: string;
}

export interface ProgressRecord {
  /** Caller's key, such as "quiz:tarot-majors". */
  id: string;
  attempts: number;
  correct: number;
  completed: boolean;
  updatedAt: string;
  /** Small, feature-specific JSON. */
  data?: Record<string, unknown>;
}

export interface ArcanaDB extends DBSchema {
  entries: {
    key: string;
    value: GrimoireEntry;
    indexes: { createdAt: string; dailyDate: string };
  };
  spreads: { key: string; value: StoredSpread };
  progress: { key: string; value: ProgressRecord };
}

export const DB_NAME = 'arcana-mystica';

type Upgrade = (
  db: IDBPDatabase<ArcanaDB>,
  tx: IDBPTransaction<ArcanaDB, StoreNames<ArcanaDB>[], 'versionchange'>,
) => void;

/**
 * migrations[n] takes the database from version n to n + 1. Only ever append: a released
 * step must not change, so that every old database walks the same path.
 */
export const migrations: Upgrade[] = [
  (db) => {
    const entries = db.createObjectStore('entries', { keyPath: 'id' });
    entries.createIndex('createdAt', 'createdAt');
    entries.createIndex('dailyDate', 'dailyDate');
    db.createObjectStore('spreads', { keyPath: 'id' });
    db.createObjectStore('progress', { keyPath: 'id' });
  },
];

export const DB_VERSION = migrations.length;

let connection: Promise<IDBPDatabase<ArcanaDB>> | null = null;

export function openArcanaDB(): Promise<IDBPDatabase<ArcanaDB>> {
  if (connection) return connection;
  if (typeof indexedDB === 'undefined') return Promise.reject(new StorageError('unavailable'));

  const opening = new Promise<IDBPDatabase<ArcanaDB>>((resolve, reject) => {
    openDB<ArcanaDB>(DB_NAME, DB_VERSION, {
      upgrade(db, oldVersion, _newVersion, tx) {
        for (const step of migrations.slice(oldVersion)) step(db, tx);
      },
      blocked() {
        reject(new StorageError('blocked'));
      },
      blocking() {
        // A newer tab wants to upgrade: let go so it can.
        void closeArcanaDB();
      },
      terminated() {
        connection = null;
      },
    }).then(resolve, (error: unknown) => reject(toStorageError(error)));
  });
  connection = opening;
  opening.catch(() => {
    if (connection === opening) connection = null;
  });
  return opening;
}

export async function closeArcanaDB(): Promise<void> {
  const current = connection;
  connection = null;
  if (current) await current.then((db) => db.close()).catch(() => undefined);
}

/** Run a database operation, turning every failure into a StorageError. */
export async function withDB<T>(run: (db: IDBPDatabase<ArcanaDB>) => Promise<T>): Promise<T> {
  try {
    return await run(await openArcanaDB());
  } catch (error) {
    throw toStorageError(error);
  }
}
