/**
 * Pictures for the playing cards, taken from the shared artwork registry. A Marseille pack
 * is used if the registry holds all 78; otherwise the Rider-Waite-Smith pack, which is a
 * different design from the one the game is played with, so the pages say so.
 */
import { artwork, type ArtDeckId, type ArtRecord } from '../../core/artwork.js';
import type { Card } from './scarto/cards.js';

export const PICTURE_DECK: Extract<ArtDeckId, 'marseille' | 'rws'> = artwork.marseille.length >= 78 ? 'marseille' : 'rws';

const records = new Map(artwork[PICTURE_DECK].map((a) => [a.id, a]));

/**
 * The game numbers Justice 8 and Strength 11, as Marseille and Piedmontese packs do.
 * Rider-Waite-Smith swaps the two, so each name is given the picture that matches it.
 */
const RWS_SWAP: Partial<Record<string, string>> = { 'major-8': 'major-11', 'major-11': 'major-8' };

export const artFor = (card: Card): ArtRecord | undefined =>
  records.get((PICTURE_DECK === 'rws' && RWS_SWAP[card.id]) || card.id);

export const PICTURE_NOTE =
  PICTURE_DECK === 'rws'
    ? 'The pictures are the Rider-Waite-Smith pack, drawn by Pamela Colman Smith and published in London in 1909, some 470 years after the first records of tarot. It is not the pack this game is played with. The game uses the Italian suits, swords, batons, cups and coins; these pictures show wands for batons and pentacles for coins, pages and knights where the game says jacks and cavaliers, and it numbers Justice XI and Strength VIII: the number in the corner of each card is the one that counts here.'
    : 'The pictures are from a Tarot de Marseille pack, not the Piedmontese pack the game is usually played with.';

/** One line for figure captions. */
export const PICTURE_CREDIT =
  PICTURE_DECK === 'rws' ? 'Pictured from the Rider-Waite-Smith pack of 1909.' : 'Pictured from a Tarot de Marseille pack.';
