/** Artwork for the playing cards. Cards without a picture get a drawn face. */
import type { Card } from './scarto/cards.js';

const PICTURES: Partial<Record<string, string>> = {};

export const artFor = (card: Card): string | null => PICTURES[card.id] ?? null;
