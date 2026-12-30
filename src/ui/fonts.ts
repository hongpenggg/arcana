import type { RoomId } from '../core/types.js';

/** Extra families per room. Cinzel and Lato are loaded by index.html. */
const FAMILIES: Partial<Record<RoomId, string[]>> = {
  lenormand: ['IM+Fell+English:ital@0;1'],
  iching: ['Noto+Serif+TC:wght@400;700'],
  omikuji: ['Shippori+Mincho:wght@400;700'],
  kaucim: ['Noto+Serif+TC:wght@400;700'],
  geomancy: ['Spectral:wght@400;600'],
  runes: ['Alegreya:wght@400;700', 'Noto+Sans+Runic'],
  atlas: ['Spectral:wght@400;600'],
  games: ['IM+Fell+English:ital@0;1'],
};

/** Adds the room's Google Fonts stylesheet once, when the room first opens. */
export function loadRoomFonts(room: RoomId): void {
  const families = FAMILIES[room];
  if (!families) return;
  const id = `room-fonts-${room}`;
  if (document.getElementById(id)) return;
  const link = document.createElement('link');
  link.id = id;
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&')}&display=swap`;
  document.head.appendChild(link);
}
