import type { TarotDeckId } from '../../../core/types.js';
import { marseille } from './marseille.js';
import { rws } from './rws.js';
import type { TarotDeck } from './types.js';

export const decks: Record<TarotDeckId, TarotDeck> = { rws, marseille };
export const deckIds: TarotDeckId[] = ['rws', 'marseille'];

export function isDeckId(value: unknown): value is TarotDeckId {
  return value === 'rws' || value === 'marseille';
}
