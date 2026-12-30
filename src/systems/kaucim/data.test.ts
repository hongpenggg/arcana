import { describe, expect, it } from 'vitest';
import { collections, educational, GRADES, guandi } from './data.js';
import { guandiSource } from './guandi.source.js';
import { sources } from './sources.js';

const HAN_LINE = /^\p{Script=Han}{7}$/u;

describe('lot collections', () => {
  it('have their stated sizes and number their lots from 1 without gaps', () => {
    expect(guandi.lots).toHaveLength(100);
    expect(educational.lots).toHaveLength(28);
    for (const c of collections) expect(c.lots.map((l) => l.number)).toEqual(c.lots.map((_, i) => i + 1));
  });

  it('keep each classical verse as four lines of seven characters, unaltered by the app', () => {
    for (const lot of guandi.lots) {
      expect(lot.verse, `lot ${lot.number}`).toHaveLength(4);
      for (const line of lot.verse) expect(line).toMatch(HAN_LINE);
      expect(lot.verse).toEqual(guandiSource[lot.number - 1]?.[3]);
      expect(lot.translation).toHaveLength(4);
    }
    expect(guandi.lots[0]?.verse).toEqual(['巍巍獨步向雲間', '玉殿千官第一班', '富貴榮華天付汝', '福如東海壽如山']);
    expect(guandi.lots[99]?.verse[0]).toBe('我本天仙雷雨師');
  });

  it('give every lot a known grade and a text of its own', () => {
    for (const c of collections) {
      for (const lot of c.lots) expect(GRADES[lot.grade], `${c.id} ${lot.number}`).toBeDefined();
      const texts = c.lots.flatMap((l) => [l.verse.join(''), l.explanation, l.translation?.join(' ') ?? l.title]);
      expect(new Set(texts).size).toBe(texts.length);
    }
  });

  it('have complete provenance backed by registered sources', () => {
    for (const c of collections) {
      for (const value of Object.values(c.provenance)) expect(value.length).toBeGreaterThan(4);
      expect(c.sourceIds.length).toBeGreaterThan(0);
      for (const id of c.sourceIds) expect(sources.find((s) => s.id === id), id).toBeDefined();
    }
  });

  it('give a documented collection a primary source that can be checked', () => {
    for (const c of collections.filter((x) => x.kind === 'documented')) {
      const primary = c.sourceIds.map((id) => sources.find((s) => s.id === id)).find((s) => s?.type === 'primary-text');
      expect(primary?.url).toMatch(/^https:\/\//);
      expect(primary?.licence).toBeTruthy();
    }
  });

  it('never present the editorial collection as coming from a temple', () => {
    for (const c of collections.filter((x) => x.kind === 'educational')) {
      expect(c.label).toMatch(/not a temple collection/);
      expect(c.sourceIds.every((id) => sources.find((s) => s.id === id)?.type === 'editorial')).toBe(true);
      expect(`${c.name} ${c.provenance.sourceText}`).not.toMatch(/temple|Thian|Kwan Im|Wong Tai Sin|Guan|Mazu/i);
      for (const l of c.lots) expect(`${l.title} ${l.verse.join(' ')} ${l.explanation}`).not.toMatch(/temple|Guanyin|Guan Di|Mazu/i);
    }
  });
});
