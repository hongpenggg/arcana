import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { artFor, artwork, deckProvenance, type ArtDeckId } from '../src/core/artwork.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const onDisk = (url: string) => join(root, 'public', url);
const suits = ['cups', 'wands', 'swords', 'pentacles'];
const tarotIds = [
  ...Array.from({ length: 22 }, (_, i) => `major-${i}`),
  ...suits.flatMap((s) => Array.from({ length: 14 }, (_, i) => `${s}-${i + 1}`)),
];

describe('artwork records', () => {
  it('has one Rider-Waite-Smith picture for each of the 78 ids', () => {
    expect(artwork.rws.map((a) => a.id).sort()).toEqual([...tarotIds].sort());
  });

  it('numbers Strength 8 and Justice 11 in Rider-Waite-Smith', () => {
    expect(artFor('rws', 'major-8')?.cardName).toBe('Strength');
    expect(artFor('rws', 'major-11')?.cardName).toBe('Justice');
    expect(artFor('rws', 'major-22')).toBeUndefined();
  });

  it('points every record at files that exist, with provenance', () => {
    for (const deck of Object.keys(artwork) as ArtDeckId[]) {
      const records = artwork[deck];
      expect(new Set(records.map((a) => a.id)).size).toBe(records.length);
      if (records.length > 0) expect(deckProvenance[deck]?.licenceBasis).toBeTruthy();
      for (const a of records) {
        for (const url of [a.fileSmall, a.file, a.file2x]) {
          expect(existsSync(onDisk(url)), url).toBe(true);
          expect(statSync(onDisk(url)).size, url).toBeGreaterThan(1000);
        }
        expect(a.sourceUrl).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
        expect(a.licence).toBeTruthy();
      }
    }
  });

  it('ships only complete WebP files for every path in the records', () => {
    for (const a of Object.values(artwork).flat()) {
      for (const url of [a.fileSmall, a.file, a.file2x]) {
        const bytes = readFileSync(onDisk(url));
        expect(bytes.toString('latin1', 0, 4), url).toBe('RIFF');
        expect(bytes.toString('latin1', 8, 12), url).toBe('WEBP');
        expect(bytes.readUInt32LE(4) + 8, url).toBe(bytes.length);
      }
    }
  });
});
