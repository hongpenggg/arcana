import { useLayoutEffect, useRef } from 'react';
import type { Spread, TarotDeckId, TarotResult } from '../../core/types.js';
import { CardBack, CardFace } from './CardFace.js';
import { decks } from './decks/index.js';
import { layoutSpread } from './layout.js';

export interface SpreadBoardProps {
  spread: Spread;
  deckId: TarotDeckId;
  /** cards[i] is in position i; missing entries are still to be dealt. */
  cards: TarotResult['cards'];
  faceUp: boolean[];
  /** Turning and selecting. Without it the board is a picture. */
  onSelect?: (index: number) => void;
  /** Where the card just dealt into `index` should fly in from. */
  flight?: { index: number; from: DOMRect };
  /** Largest card width in pixels. */
  cardWidth?: number;
}

export function SpreadBoard({ spread, deckId, cards, faceUp, onSelect, flight, cardWidth = 132 }: SpreadBoardProps) {
  const layout = layoutSpread(spread);
  const slots = useRef<(HTMLLIElement | null)[]>([]);

  useLayoutEffect(() => {
    if (!flight) return;
    const node = slots.current[flight.index];
    if (!node || typeof node.animate !== 'function') return;
    const to = node.getBoundingClientRect();
    if (!to.width) return;
    const dx = flight.from.left - to.left;
    const dy = flight.from.top - to.top;
    node.animate([{ translate: `${dx}px ${dy}px` }, { translate: '0 0' }], { duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)' });
  }, [flight]);

  return (
    <ol
      className="tarot-board"
      aria-label={`${spread.name} layout`}
      style={{ aspectRatio: String(layout.aspect), maxWidth: `${Math.round(layout.columns * cardWidth)}px` }}
    >
      {layout.slots.map((slot, i) => {
        const card = cards[i];
        const name = spread.positions[i]?.name ?? '';
        const up = faceUp[i] === true;
        const title = card && up ? `${decks[deckId].card(card.cardId)?.title}${card.reversed ? ', reversed' : ''}` : '';
        const flip = card && (
          <span className={up ? 'tarot-flip tarot-flip-up' : 'tarot-flip'}>
            <span className="tarot-side">
              <CardBack />
            </span>
            <span className="tarot-side tarot-side-front">
              {up && <CardFace deckId={deckId} cardId={card.cardId} reversed={card.reversed} eager />}
            </span>
          </span>
        );
        return (
          <li
            key={i}
            ref={(el) => {
              slots.current[i] = el;
            }}
            className={slot.crossed ? 'tarot-slot tarot-slot-crossed' : 'tarot-slot'}
            style={{ left: `${slot.left}%`, top: `${slot.top}%`, width: `${slot.width}%` }}
          >
            {!card ? (
              <span className="tarot-empty">
                <span aria-hidden="true">{i + 1}</span>
                <span className="sr-only">
                  Position {i + 1}, {name}: empty
                </span>
              </span>
            ) : onSelect ? (
              <button
                type="button"
                className="tarot-card-button"
                aria-label={up ? `${name}: ${title}. Go to its meaning` : `Turn over position ${i + 1}, ${name}`}
                onClick={() => onSelect(i)}
              >
                {flip}
              </button>
            ) : (
              <span className="tarot-card-button">
                <span className="sr-only">
                  Position {i + 1}, {name}
                </span>
                {flip}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
