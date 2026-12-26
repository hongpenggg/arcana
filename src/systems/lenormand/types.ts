export type Suit = 'hearts' | 'diamonds' | 'spades' | 'clubs';
export type Rank = '6' | '7' | '8' | '9' | '10' | 'jack' | 'queen' | 'king' | 'ace';
export type Polarity = 'favourable' | 'unfavourable' | 'neutral' | 'mixed';

export const THEMES = {
  news: 'news and messages',
  movement: 'movement and travel',
  luck: 'luck and good fortune',
  home: 'home and family',
  body: 'health and growth',
  doubt: 'doubt and confusion',
  desire: 'desire and complication',
  endings: 'endings',
  joy: 'pleasure and joy',
  sudden: 'sudden change',
  talk: 'talk and tension',
  beginnings: 'new beginnings',
  work: 'work and self-interest',
  power: 'power and authority',
  hope: 'hope and guidance',
  loyalty: 'loyalty and support',
  solitude: 'distance and solitude',
  society: 'public life',
  obstacle: 'obstacles',
  choice: 'choices',
  loss: 'loss and worry',
  love: 'love and attachment',
  commitment: 'commitment',
  knowledge: 'knowledge and secrets',
  person: 'people',
  peace: 'maturity and peace',
  success: 'success',
  feeling: 'feeling and recognition',
  solution: 'answers',
  money: 'money and resources',
  stability: 'stability',
  burden: 'burden and faith',
} as const;

export type Theme = keyof typeof THEMES;

export interface LenormandCard {
  n: number;
  name: string;
  german: string;
  /** Other names found on decks and in other schools. */
  variants: string[];
  inset: { rank: Rank; suit: Suit };
  polarity: Polarity;
  keywords: string[];
  themes: [Theme, ...Theme[]];
  /** The word the card contributes when it is read first, as the subject. */
  noun: string;
  /** The word it contributes when it is read second, describing the card before it. */
  modifier: string;
  traditional: string;
  modern: string;
  near: string;
  far: string;
  love: string;
  work: string;
  money: string;
  symbolism: string;
  /** Slugs shared with the Symbolism Atlas. */
  symbols: string[];
  /** Where schools or decks disagree. */
  schools?: string;
  /** What this picture did in the Game of Hope. */
  game?: string;
}
