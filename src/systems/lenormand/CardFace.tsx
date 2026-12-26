import { CardArt } from './art.js';
import { getCard, insetLabel, RANK_LABEL } from './data.js';
import type { Suit } from './types.js';

const PIPS: Record<Suit, string> = {
  hearts: 'M5 9C2 6.5 0 5 0 2.8A2.6 2.6 0 0 1 5 1.8 2.6 2.6 0 0 1 10 2.8C10 5 8 6.5 5 9Z',
  diamonds: 'M5 0 9 5 5 10 1 5Z',
  spades: 'M5 0C8 2.8 10 4 10 6.2A2.4 2.4 0 0 1 5.6 7.4L6.6 10H3.4L4.4 7.4A2.4 2.4 0 0 1 0 6.2C0 4 2 2.8 5 0Z',
  clubs: 'M5 0a2.4 2.4 0 0 1 1.6 4.2 2.4 2.4 0 1 1-1 3.6L6.6 10H3.4L4.4 7.8a2.4 2.4 0 1 1-1-3.6A2.4 2.4 0 0 1 5 0Z',
};

const SHORT: Record<string, string> = { jack: 'J', queen: 'Q', king: 'K', ace: 'A' };

/** A card in the layout of the old packs: number, playing-card inset, picture, name. */
export function CardFace({ n, label }: { n: number; label?: string }) {
  const card = getCard(n);
  const { rank, suit } = card.inset;
  return (
    <span className="len-card" role="img" aria-label={label ?? `${card.name}, card ${n}, ${insetLabel(card)}`}>
      <span className="len-card-top" aria-hidden="true">
        <span className="len-card-number">{n}</span>
        <span className={`len-inset len-${suit}`} title={insetLabel(card)}>
          {SHORT[rank] ?? RANK_LABEL[rank]}
          <svg viewBox="0 0 10 10">
            <path d={PIPS[suit]} />
          </svg>
        </span>
      </span>
      <span className="len-card-art" aria-hidden="true">
        <CardArt n={n} />
      </span>
      <span className="len-card-name" aria-hidden="true">
        {card.name}
      </span>
    </span>
  );
}

export function CardBack() {
  return <span className="len-card len-back" aria-hidden="true" />;
}
