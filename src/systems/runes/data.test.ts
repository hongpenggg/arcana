import { describe, expect, it } from 'vitest';
import { NOT_REVERSIBLE, RUNES } from './data.js';

describe('rune data', () => {
  it('is the 24 Elder Futhark runes in order, with Unicode characters and transliterations', () => {
    expect(RUNES.map((r) => r.glyph).join('')).toBe('ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ');
    expect(RUNES.map((r) => r.translit).join(' ')).toBe('f u þ a r k g w h n i j ï p z s t b e m l ŋ d o');
    expect(new Set(RUNES.map((r) => r.id)).size).toBe(24);
    for (const rune of RUNES) expect(rune.name.startsWith('*')).toBe(true);
    expect([1, 2, 3].map((a) => RUNES.filter((r) => r.aett === a).length)).toEqual([8, 8, 8]);
  });

  it('computes from the carving which runes cannot be reversed', () => {
    expect([...NOT_REVERSIBLE].sort()).toEqual(['dagaz', 'eihwaz', 'gebo', 'hagalaz', 'ingwaz', 'isaz', 'jera', 'naudiz', 'sowilo']);
    for (const rune of RUNES) expect(rune.modern.reversed === null).toBe(NOT_REVERSIBLE.includes(rune.id));
  });

  it('records which runes the 16-rune poems leave out', () => {
    const absent = RUNES.filter((r) => !r.norwegian).map((r) => r.id);
    expect(absent).toEqual(['gebo', 'wunjo', 'eihwaz', 'perthro', 'algiz', 'ehwaz', 'ingwaz', 'dagaz', 'othala']);
    expect(RUNES.filter((r) => !r.icelandic).map((r) => r.id)).toEqual(absent);
  });

  it('writes a separate modern reading for every rune', () => {
    expect(new Set(RUNES.map((r) => r.modern.upright)).size).toBe(24);
    expect(new Set(RUNES.map((r) => r.evidence)).size).toBe(24);
  });
});
