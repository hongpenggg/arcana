export type Suit = 'wands' | 'cups' | 'swords' | 'pentacles';

export interface Keywords {
  upright: string[];
  reversed: string[];
}

/** What is written per card in cards/*.ts. Everything here is Arcana editorial text. */
export interface CardEntry {
  id: string;
  name: string;
  keywords: Keywords;
  upright: string;
  reversed: string;
  /** What Pamela Colman Smith actually drew. */
  visual: string;
  symbolism: string;
  /** Historical or deck-specific note. */
  note: string;
  related: string[];
  /** Symbolism Atlas slugs. */
  atlas: string[];
  /** Majors only: this trump's place in the Fool's Journey, a modern teaching device. */
  journey?: string;
}

export interface TarotCard extends CardEntry {
  arcana: 'major' | 'minor';
  suit?: Suit;
  /** 0-21 for trumps; 1-14 for suit cards (11 page, 12 knight, 13 queen, 14 king). */
  rank: number;
  element?: 'Fire' | 'Water' | 'Air' | 'Earth';
  numerology: string;
  /** Always a Golden Dawn attribution; say so wherever it is shown. */
  astrology?: string;
}
