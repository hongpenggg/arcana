import { waiteQuotes } from './waite.js';

export function WaiteQuote({ cardId, reversed }: { cardId: string; reversed: boolean }) {
  const quote = waiteQuotes[cardId];
  const text = reversed ? quote?.reversed : quote?.upright;
  if (!text) return null;
  return (
    <figure className="tarot-quote">
      <blockquote>“{text}”</blockquote>
      <figcaption className="text-sm text-muted">
        A. E. Waite on the card {reversed ? 'reversed' : 'upright'}, The Pictorial Key to the Tarot, 1911. Historical
        fortune-telling wording, not Arcana’s reading.
      </figcaption>
    </figure>
  );
}
