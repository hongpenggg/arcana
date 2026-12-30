import type { TarotDeckId } from '../../core/types.js';

export const entryPath = (deckId: TarotDeckId, cardId: string) =>
  `/encyclopedia/tarot/${cardId}${deckId === 'rws' ? '' : `?deck=${deckId}`}`;
