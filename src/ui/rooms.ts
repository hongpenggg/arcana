import type { RoomId } from '../core/types.js';

/**
 * Room palettes. This is the single source for src/index.css (see theme.test.ts,
 * which fails if the two drift or if a text pair drops below WCAG AA).
 */
export interface RoomPalette {
  ground: string;
  surface: string;
  ink: string;
  muted: string;
  accent: string;
  accentInk: string;
  rule: string;
  /** Text placed straight on the wall. */
  onGround: string;
  onGroundMuted: string;
}

const room = (p: Omit<RoomPalette, 'onGround' | 'onGroundMuted'> & Partial<RoomPalette>): RoomPalette => ({
  onGround: p.ink,
  onGroundMuted: p.muted,
  ...p,
});

const midnight = room({
  ground: '#0f0c29',
  surface: '#1b1740',
  ink: '#ece8ff',
  muted: '#b3aad6',
  accent: '#b98cff',
  accentInk: '#140c2e',
  rule: '#3c3670',
});

export const ROOM_PALETTES: Record<RoomId, RoomPalette> = {
  sanctuary: midnight,
  tarot: midnight,
  lenormand: room({
    ground: '#d9ceac',
    surface: '#ebe2c6',
    ink: '#2a2a20',
    muted: '#56533f',
    accent: '#34543f',
    accentInk: '#f5efd9',
    rule: '#a89a6f',
  }),
  iching: room({
    ground: '#e6e4da',
    surface: '#f3f1e9',
    ink: '#15171a',
    muted: '#55564f',
    accent: '#9c2519',
    accentInk: '#ffffff',
    rule: '#b9b6a7',
  }),
  omikuji: room({
    ground: '#a92d1c',
    surface: '#fbf7ec',
    ink: '#1f1a17',
    muted: '#5f554d',
    accent: '#a92d1c',
    accentInk: '#ffffff',
    rule: '#d8cbb2',
    onGround: '#fff6ea',
    onGroundMuted: '#ffe6cf',
  }),
  kaucim: room({
    ground: '#360b0c',
    surface: '#521315',
    ink: '#fbe9c6',
    muted: '#dcb98d',
    accent: '#e2b24e',
    accentInk: '#2a0808',
    rule: '#7d2f27',
  }),
  geomancy: room({
    ground: '#cba970',
    surface: '#dfc491',
    ink: '#2a1c0d',
    muted: '#553d20',
    accent: '#1f3c66',
    accentInk: '#fdf5e2',
    rule: '#9c7c48',
  }),
  runes: room({
    ground: '#1a231f',
    surface: '#28332d',
    ink: '#e6e5d8',
    muted: '#adb5a6',
    accent: '#d19a58',
    accentInk: '#1a130a',
    rule: '#4a584e',
  }),
  atlas: room({
    ground: '#e7ebe8',
    surface: '#f7f9f6',
    ink: '#1d2229',
    muted: '#505a62',
    accent: '#274a80',
    accentInk: '#ffffff',
    rule: '#bcc5c2',
  }),
  games: room({
    ground: '#1b4435',
    surface: '#265745',
    ink: '#f7efd9',
    muted: '#c5d3bd',
    accent: '#ecbb5c',
    accentInk: '#1d1606',
    rule: '#4a7a64',
  }),
};

const DISPLAY: Record<RoomId, string> = {
  sanctuary: "'Cinzel', serif",
  tarot: "'Cinzel', serif",
  lenormand: "'IM Fell English', Georgia, serif",
  iching: "'Noto Serif TC', 'Songti TC', serif",
  omikuji: "'Shippori Mincho', 'Hiragino Mincho ProN', serif",
  kaucim: "'Noto Serif TC', 'Songti TC', serif",
  geomancy: "'Spectral', Georgia, serif",
  runes: "'Alegreya', Georgia, serif",
  atlas: "'Spectral', Georgia, serif",
  games: "'IM Fell English', Georgia, serif",
};

export const displayFont = (id: RoomId): string => DISPLAY[id];
