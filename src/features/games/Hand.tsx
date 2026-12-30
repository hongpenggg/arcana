import { useRef, useState, type KeyboardEvent } from 'react';
import { CardFace } from './PlayingCard.js';
import { cardName, sortHand, SUIT_NAMES, type Card, type Suit } from './scarto/cards.js';

export interface HandProps {
  cards: readonly Card[];
  /** Cards that can be chosen now. The rest stay focusable so their reason can be read. */
  enabled: ReadonlySet<string>;
  selected?: ReadonlySet<string>;
  onChoose: (card: Card) => void;
  label: string;
  /** Shade the unplayable cards; off while there is no choice to make. */
  dim?: boolean;
}

/** A hand sorted into suits, one tab stop, arrow keys to move between cards. */
export function Hand({ cards, enabled, selected, onChoose, label, dim = true }: HandProps) {
  const sorted = sortHand(cards);
  const [at, setAt] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const current = Math.min(at, sorted.length - 1);

  const onKey = (e: KeyboardEvent) => {
    const step: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    let to: number | null = null;
    if (e.key in step) to = (current + (step[e.key] as number) + sorted.length) % sorted.length;
    if (e.key === 'Home') to = 0;
    if (e.key === 'End') to = sorted.length - 1;
    if (to === null) return;
    e.preventDefault();
    setAt(to);
    root.current?.querySelectorAll<HTMLButtonElement>('button')[to]?.focus();
  };

  const groups: { suit: Suit; cards: { card: Card; index: number }[] }[] = [];
  sorted.forEach((card, index) => {
    const last = groups[groups.length - 1];
    if (last?.suit === card.suit) last.cards.push({ card, index });
    else groups.push({ suit: card.suit, cards: [{ card, index }] });
  });

  return (
    <div ref={root} className={`hand ${dim ? 'choosing' : ''}`} role="group" aria-label={label}>
      {groups.map((g) => (
        <div key={g.suit} className="hand-suit" role="group" aria-label={SUIT_NAMES[g.suit]}>
          {g.cards.map(({ card, index }) => (
            <button
              key={card.id}
              type="button"
              className="card-button"
              data-card={card.id}
              tabIndex={index === current ? 0 : -1}
              aria-label={cardName(card)}
              aria-disabled={!enabled.has(card.id)}
              aria-pressed={selected ? selected.has(card.id) : undefined}
              onKeyDown={onKey}
              onFocus={() => setAt(index)}
              onClick={() => onChoose(card)}
            >
              <CardFace card={card} />
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
