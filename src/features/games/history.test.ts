import { describe, expect, it } from 'vitest';
import { coreSources } from '../../core/sources.js';
import { CHAPTERS } from './history.js';
import { sources } from './sources.js';

describe('history', () => {
  it('cites only records that exist', () => {
    const known = new Set([...coreSources, ...sources].map((s) => s.id));
    for (const chapter of CHAPTERS) {
      expect(chapter.sourceIds.length).toBeGreaterThan(0);
      expect(chapter.sourceIds.filter((id) => !known.has(id))).toEqual([]);
    }
  });
});
