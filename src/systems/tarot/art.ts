/** Reads the shared artwork registry; a card without a picture falls back to a drawn face. */
import { artFor, artwork, type ArtRecord } from '../../core/artwork.js';
import type { TarotDeckId } from '../../core/types.js';
import { deckIds } from './decks/index.js';

export const cardArt = (deckId: TarotDeckId, cardId: string): ArtRecord | undefined => artFor(deckId, cardId);

/** The decks a reader may choose: those with pictures. A deck returns here by itself once its artwork arrives. */
export const offeredDeckIds = (): TarotDeckId[] => deckIds.filter((id) => artwork[id].length > 0);

export const creditLine = (art: ArtRecord): string =>
  `${art.attribution ?? `Picture: ${art.creator}, ${art.year}.`} Licence: ${art.licence}.`;
