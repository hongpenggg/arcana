import { getCard } from './data.js';

/** How the two person cards are spoken of. "Neutral" is a modern adaptation. */
export function personLabel(card: number, significator: 28 | 29, neutral: boolean): string {
  if (!neutral) return getCard(card).name;
  return card === significator ? 'you' : 'the other person';
}
