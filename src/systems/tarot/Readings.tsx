import { Link } from 'react-router';
import type { Spread, TarotDeckId, TarotResult } from '../../core/types.js';
import { Button } from '../../ui/Button.js';
import { CardFace } from './CardFace.js';
import { decks } from './decks/index.js';
import { entryPath } from './paths.js';
import { WaiteQuote } from './WaiteQuote.js';

export function Readings({
  spread,
  deckId,
  cards,
  faceUp,
  onTurn,
  compact = false,
}: {
  spread: Spread;
  deckId: TarotDeckId;
  cards: TarotResult['cards'];
  faceUp: boolean[];
  onTurn?: (index: number) => void;
  compact?: boolean;
}) {
  return (
    <ol className="tarot-readings">
      {cards.map((drawn, i) => {
        const position = spread.positions[i];
        const card = decks[deckId].card(drawn.cardId);
        if (!position || !card) return null;
        const keywords = (drawn.reversed ? card.keywords.reversed : card.keywords.upright).join(', ');
        const up = faceUp[i] === true;
        return (
          <li key={i} id={`tarot-reading-${i}`} tabIndex={-1} className="panel tarot-reading">
            <h3 className="text-lg">
              {i + 1}. {position.name}
            </h3>
            {position.description && <p className="text-sm text-muted">{position.description}</p>}
            {!up ? (
              <p className="mt-3">
                <Button variant="quiet" onClick={() => onTurn?.(i)}>
                  Turn over this card
                </Button>
              </p>
            ) : (
              <div className={compact ? 'mt-2' : 'tarot-reading-body'}>
                {!compact && (
                  <div className="tarot-thumb" aria-hidden="true">
                    <CardFace deckId={deckId} cardId={drawn.cardId} reversed={drawn.reversed} />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="font-bold">
                    <Link className="text-link" to={entryPath(deckId, drawn.cardId)}>
                      {card.title}
                    </Link>
                    {drawn.reversed && <span className="tarot-gold">, reversed</span>}
                  </p>
                  <p className="text-sm text-muted">{keywords}</p>
                  {!compact && (
                    <>
                      <p className="mt-2">{drawn.reversed ? card.reversed : card.upright}</p>
                      <details className="mt-2">
                        <summary className="tarot-summary">The picture</summary>
                        <p className="mt-1 text-sm">{card.visual}</p>
                        <p className="mt-2 text-sm">{card.symbolism}</p>
                        {deckId === 'rws' && <WaiteQuote cardId={drawn.cardId} reversed={drawn.reversed} />}
                      </details>
                    </>
                  )}
                </div>
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
