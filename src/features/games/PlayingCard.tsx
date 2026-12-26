import { useState } from 'react';
import { artFor } from './art.js';
import { roman, type Card, type Suit } from './scarto/cards.js';

/** Suit signs drawn after the Italian suits: curved sword, knobbed baton, cup, coin. */
export function SuitGlyph({ suit }: { suit: Suit }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`suit suit-${suit}`}>
      {suit === 'swords' && <path d="M19 2C12 6 8 11 7 16l-3-1-1 2 4 1.5L8.5 22l2-1-1-3.500C16 14 20 9 19 2Z" />}
      {suit === 'batons' && <path d="M17 2a4 4 0 0 0-3 6L5 18a3 3 0 1 0 2 2l10-9a4 4 0 1 0 0-9Z" />}
      {suit === 'cups' && <path d="M5 3h14c0 7-2.500 10-5.500 11v5l4 2v1h-11v-1l4-2v-5C7.500 13 5 10 5 3Z" />}
      {suit === 'coins' && (
        <path fillRule="evenodd" d="M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20Zm0 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12Zm0 3 3 3-3 3-3-3 3-3Z" />
      )}
      {(suit === 'trumps' || suit === 'fool') && <path d="m12 2 2.500 7.500H22l-6 4.500 2.500 8-6.500-5-6.500 5 2.500-8-6-4.500h7.500Z" />}
    </svg>
  );
}

const INDEX: Record<number, string> = { 1: 'A', 11: 'J', 12: 'C', 13: 'Q', 14: 'K' };

export function cardIndex(card: Card): string {
  if (card.suit === 'fool') return 'Fool';
  if (card.suit === 'trumps') return roman(card.rank);
  return INDEX[card.rank] ?? String(card.rank);
}

/** The face only; the name is supplied by whatever wraps it. */
export function CardFace({ card }: { card: Card }) {
  const [failed, setFailed] = useState<string | null>(null);
  const picture = artFor(card);
  const art = picture && failed !== picture.file ? picture : undefined;
  return (
    <span className={`card-face card-${card.suit} ${art ? 'has-art' : ''}`} aria-hidden="true">
      {art && (
        <img
          src={art.file}
          alt=""
          width={art.width}
          height={art.height}
          loading="lazy"
          decoding="async"
          draggable={false}
          onError={() => setFailed(art.file)}
        />
      )}
      {!art && card.suit === 'trumps' && <span className="card-numeral">{cardIndex(card)}</span>}
      <span className="card-index">
        {cardIndex(card)}
        {card.suit !== 'trumps' && card.suit !== 'fool' && <SuitGlyph suit={card.suit} />}
      </span>
      {!art && card.suit !== 'trumps' && <SuitGlyph suit={card.suit} />}
    </span>
  );
}
