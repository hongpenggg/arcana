/** Reads the shared artwork registry; a card without a picture falls back to a drawn face. */
import { artFor, type ArtRecord } from '../../core/artwork.js';
import type { TarotDeckId } from '../../core/types.js';

export const cardArt = (deckId: TarotDeckId, cardId: string): ArtRecord | undefined => artFor(deckId, cardId);

export const creditLine = (art: ArtRecord): string =>
  `${art.attribution ?? `Picture: ${art.creator}, ${art.year}.`} Licence: ${art.licence}.`;
