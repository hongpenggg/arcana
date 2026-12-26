/** Learning progress: quiz scores and completed lessons. */
import { withDB, type ProgressRecord } from './db.js';

export function listProgress(): Promise<ProgressRecord[]> {
  return withDB((db) => db.getAll('progress'));
}

export function getProgress(id: string): Promise<ProgressRecord | undefined> {
  return withDB((db) => db.get('progress', id));
}

function change(id: string, apply: (record: ProgressRecord) => void): Promise<ProgressRecord> {
  return withDB(async (db) => {
    const tx = db.transaction('progress', 'readwrite');
    const record = (await tx.store.get(id)) ?? {
      id,
      attempts: 0,
      correct: 0,
      completed: false,
      updatedAt: '',
    };
    apply(record);
    record.updatedAt = new Date().toISOString();
    await tx.store.put(record);
    await tx.done;
    return record;
  });
}

export function recordAttempt(id: string, correct: boolean): Promise<ProgressRecord> {
  return change(id, (r) => {
    r.attempts += 1;
    if (correct) r.correct += 1;
  });
}

export function markCompleted(id: string, completed = true): Promise<ProgressRecord> {
  return change(id, (r) => {
    r.completed = completed;
  });
}

export function setProgressData(id: string, data: Record<string, unknown>): Promise<ProgressRecord> {
  return change(id, (r) => {
    r.data = data;
  });
}
