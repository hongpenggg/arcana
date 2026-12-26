import { describe, expect, it } from 'vitest';
import { hexagram, hexagramByLines, hexagrams, trigrams } from './data.js';
import { corrections, tidy } from './corrections.js';
import { complementPattern, inversePattern, nuclearPattern } from './relations.js';
import { sources } from './sources.js';
import { enText } from './text.en.js';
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

describe('the Legge text after correction', () => {
  const passages = hexagrams.flatMap((h) => {
    const t = hexagramText(h.number);
    return [t.judgment, t.image, ...t.lines, ...(t.extra ? [t.extra] : [])].map((p, i) => [`${h.number}:${i}`, p.en!] as const);
  });
  const words = (s: string) => s.match(/[\p{L}’-]+/gu) ?? [];

  it('covers all 514 passages', () => {
    expect(passages).toHaveLength(514);
  });

  it('applies each listed correction to exactly one place', () => {
    for (const c of corrections) {
      const t = enText[c.hexagram - 1]!;
      const raw = c.part === 'judgment' ? t.judgment : c.part === 'image' ? t.image : t.lines[c.part - 1]!;
      expect(tidy(raw).split(c.find), `${c.hexagram} ${c.part} ${c.find}`).toHaveLength(2);
    }
  });

  it('has no digits, stray spacing, straight quotes or lone letters', () => {
    for (const [at, en] of passages) {
      expect(en, at).not.toMatch(/\d|\s{2}|\s[,.;:!?)]|\(\s|["']|[*_^~|\\/[\]{}<>]|\ufffd/);
      // "a", "I" and "O" are words; "Î" is Legge's name for hexagram 27.
      expect(words(en).filter((w) => w.length === 1 && /\p{L}/u.test(w) && !['a', 'A', 'I', 'O', 'Î'].includes(w)), at).toEqual([]);
    }
  });

  it('balances brackets and quotation marks, and ends every passage', () => {
    const count = (s: string, re: RegExp) => s.match(re)?.length ?? 0;
    for (const [at, en] of passages) {
      expect(count(en, /\(/g), at).toBe(count(en, /\)/g));
      // A closing mark followed by a letter is an apostrophe.
      expect(count(en, /‘/g), at).toBe(count(en, /(?<!s)’(?!\p{L})|(?<=[.,!?]s)’/gu));
      expect(en, at).toMatch(/[.!?][’)]*$/);
      expect(en, at).not.toMatch(/,’ [A-Z]|[a-z]\. [a-z]|\)\)? of\)/);
    }
  });

  it('has no word split in two', () => {
    const seen = new Map<string, number>();
    for (const [, en] of passages) for (const w of words(en)) seen.set(w.toLowerCase(), (seen.get(w.toLowerCase()) ?? 0) + 1);
    // Ordinary pairs whose joined form is also a word.
    const real = new Set(['a way', 'a round', 'a part', 'a long', 'a head', 'in to', 'on to', 'for ever', 'no thing', 'be come', 'any thing']);
    const split: string[] = [];
    for (const [at, en] of passages) {
      for (const m of en.toLowerCase().matchAll(/(?<![\p{L}’-])([\p{L}]+) (?=([\p{L}]+))/gu)) {
        const [a, b] = [m[1]!, m[2]!];
        const fragment = (seen.get(a) ?? 0) < 2 || (seen.get(b) ?? 0) < 2;
        if (fragment && seen.has(a + b) && !real.has(`${a} ${b}`)) split.push(`${at} ${a} ${b}`);
      }
    }
    expect(split).toEqual([]);
  });

  it('keeps the readings that were repaired', () => {
    expect(hexagramText(6).lines[2]!.en).toContain('perchance');
    expect(hexagramText(13).lines[5]!.en).toContain('representative');
    expect(hexagramText(16).judgment.en).toMatch(/^Yü indicates/);
    expect(hexagramText(16).image.en).toMatch(/their highest ancestor and their father\.$/);
    expect(hexagramText(47).lines[5]!.en).toContain('repent it.’ If');
  });
});
