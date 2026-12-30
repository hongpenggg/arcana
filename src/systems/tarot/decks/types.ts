import type { TarotDeckId } from '../../../core/types.js';
import type { Keywords } from '../types.js';

/** One card as a particular deck titles, draws and reads it. */
export interface DeckCard {
  id: string;
  title: string;
  /** Printed numeral, empty where the card has none. */
  numeral: string;
  keywords: Keywords;
  upright: string;
  reversed: string;
  visual: string;
  symbolism: string;
  note: string;
}

export interface TarotDeck {
  id: TarotDeckId;
  name: string;
  shortName: string;
  structure: string;
  history: string;
  convention: string;
  sourceIds: string[];
  /** Suit names as this deck calls them, keyed by the app's suit ids. */
  suitNames: Record<'wands' | 'cups' | 'swords' | 'pentacles', string>;
  card(id: string): DeckCard | undefined;
}
