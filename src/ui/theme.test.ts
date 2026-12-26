// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ROOM_PALETTES } from './rooms.js';

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
};

const css = readFileSync('src/index.css', 'utf8');

describe.each(Object.entries(ROOM_PALETTES))('%s palette', (room, p) => {
  it.each([
    ['text on the wall', p.onGround, p.ground],
    ['secondary text on the wall', p.onGroundMuted, p.ground],
    ['text on a surface', p.ink, p.surface],
    ['secondary text on a surface', p.muted, p.surface],
    ['accent text on a surface', p.accent, p.surface],
    ['button text', p.accentInk, p.accent],
  ])('meets AA for %s', (_, text, background) => {
    expect(contrast(text, background)).toBeGreaterThanOrEqual(4.5);
  });

  it('matches the variables in index.css', () => {
    const block = css.split(`[data-room="${room}"] {`)[1]?.split('}')[0] ?? '';
    for (const [key, value] of Object.entries(p)) {
      const name = key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
      expect(block).toContain(`--${name}: ${value};`);
    }
  });
});
