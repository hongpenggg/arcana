import { describe, expect, it } from 'vitest';
import { hexagram, hexagramByLines, hexagrams, trigrams } from './data.js';
import { complementPattern, inversePattern, nuclearPattern } from './relations.js';
import { sources } from './sources.js';
import { hexagramText } from './text.js';

const HAN = /\p{Script=Han}/u;

describe('the 64 hexagrams', () => {
  it('has 64 distinct line patterns numbered in King Wen order, matching the Unicode block', () => {
    expect(hexagrams).toHaveLength(64);
    expect(new Set(hexagrams.map((h) => h.lines)).size).toBe(64);
    hexagrams.forEach((h, i) => {
      expect(h.number).toBe(i + 1);
      expect(h.symbol.codePointAt(0)).toBe(0x4dc0 + i);
    });
    expect(hexagrams[0]!.symbol).toBe('䷀');
    expect(hexagrams[63]!.symbol).toBe('䷿');
  });

  it('builds lines bottom first: lower trigram, then upper', () => {
    for (const h of hexagrams) expect(h.lines).toBe(h.lower.lines + h.upper.lines);
    // 復: one solid line at the bottom of five broken ones.
    expect(hexagram(24).lines).toBe('100000');
    // 剝: the single solid line is at the top.
    expect(hexagram(23).lines).toBe('000001');
    expect(hexagram(3).lower.id).toBe('zhen');
    expect(hexagram(3).upper.id).toBe('kan');
    expect(hexagramByLines('111000').number).toBe(11);
  });

  it('matches the Unicode trigram characters', () => {
    // U+2630 to U+2637 run Heaven, Lake, Fire, Thunder, Wind, Water, Mountain, Earth.
    trigrams.forEach((t, i) => expect(t.symbol.codePointAt(0)).toBe(0x2630 + i));
    expect(trigrams.map((t) => t.lines)).toEqual(['111', '110', '101', '100', '011', '010', '001', '000']);
  });

  it('follows the received pairing: each even hexagram inverts, or else complements, the one before', () => {
    for (let n = 1; n <= 64; n += 2) {
      const a = hexagram(n).lines;
      const expected = inversePattern(a) === a ? complementPattern(a) : inversePattern(a);
      expect(hexagram(n + 1).lines, `pair ${n}`).toBe(expected);
    }
  });

  it('derives the nuclear hexagram from lines two to five', () => {
    expect(hexagramByLines(nuclearPattern(hexagram(11).lines)).number).toBe(54);
    expect(hexagramByLines(nuclearPattern(hexagram(63).lines)).number).toBe(64);
  });
});

describe('texts', () => {
  const all = hexagrams.map((h) => hexagramText(h.number));

  it('has 64 judgments, 64 images and 384 lines in both languages, with paraphrases', () => {
    const judgments = all.map((t) => t.judgment);
    const images = all.map((t) => t.image);
    const lines = all.flatMap((t) => t.lines);
    expect([judgments.length, images.length, lines.length]).toEqual([64, 64, 384]);
    for (const p of [...judgments, ...images, ...lines]) {
      expect(p.zh[0]).toMatch(HAN);
      expect(p.zh[1]).toMatch(HAN);
      expect([...p.zh[1]]).toHaveLength([...p.zh[0]].length);
      expect(p.en?.length ?? 0).toBeGreaterThan(20);
      expect(p.note.length).toBeGreaterThan(5);
    }
    for (const t of all) {
      expect(t.lines).toHaveLength(6);
      expect(t.context.length).toBeGreaterThan(30);
    }
  });

  it('gives 用九 and 用六 to hexagrams 1 and 2 only', () => {
    expect(all.map((t, i) => (t.extra ? i + 1 : 0)).filter(Boolean)).toEqual([1, 2]);
    for (const t of all.slice(0, 2)) {
      expect(t.extra!.zh[0]).toMatch(HAN);
      expect(t.extra!.en).toBeTruthy();
      expect(t.extra!.note).toBeTruthy();
    }
  });

  it('carries no wiki markup or page furniture', () => {
    for (const t of all) {
      for (const p of [t.judgment, t.image, ...t.lines]) {
        expect(p.zh.join('')).not.toMatch(/[{}[\]<>|A-Za-z*]/);
        expect(p.en).not.toMatch(/[{}[\]<>|/\\]|THE Y|HEXAGRAM|TEXT\./);
      }
    }
  });

  it('keeps well-known readings of the Chinese text', () => {
    expect(all[0]!.lines[0]!.zh).toEqual(['潛龍勿用。', '潜龙勿用。']);
    expect(all[14]!.judgment.zh[0]).toBe('亨，君子有終。');
    expect(all[28]!.judgment.zh[0].startsWith('習坎')).toBe(true);
  });

  it('has Great Images that name both trigrams, so none is out of step', () => {
    const words: Record<string, RegExp> = {
      qian: /heaven|sky/, dui: /marsh|lake/, li: /fire|bright|lightning/, zhen: /thunder/,
      xun: /wind|wood|tree/, kan: /water|cloud|rain|spring|defile/, gen: /mountain|hill/, kun: /earth/,
    };
    hexagrams.forEach((h, i) => {
      const opening = all[i]!.image.en!.split('accordance')[0]!.toLowerCase();
      expect(opening, `image ${h.number}`).toMatch(words[h.lower.id]!);
      expect(opening, `image ${h.number}`).toMatch(words[h.upper.id]!);
    });
  });
});

describe('sources', () => {
  it('has unique ids, a stated basis, and no link on unopened works', () => {
    expect(new Set(sources.map((s) => s.id)).size).toBe(sources.length);
    for (const s of sources) {
      expect(s.id.startsWith('iching-')).toBe(true);
      expect(s.basis).toBeTruthy();
      if (s.basis !== 'opened') expect(s.url).toBeUndefined();
    }
  });
});
