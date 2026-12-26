import type { ResultOf } from '../../core/types.js';
import { decks } from './decks/index.js';
import { canonicalSpread } from './engine.js';
import { Readings } from './Readings.js';
import { SpreadBoard } from './SpreadBoard.js';
import './styles.css';

/** A finished reading drawn from the result alone: no animation, no state. */
export default function TarotResultView({ result, compact = false }: { result: ResultOf<'tarot'>; compact?: boolean }) {
  const spread = canonicalSpread(result.spread);
  const faceUp = result.cards.map(() => true);
  return (
    <div data-room="tarot" className="tarot-result">
      <p className="mb-3 text-sm text-muted">
        {spread.name}, {decks[result.deckId].name} deck, reversals {result.reversalsEnabled ? 'on' : 'off'}.
      </p>
      <SpreadBoard spread={spread} deckId={result.deckId} cards={result.cards} faceUp={faceUp} cardWidth={compact ? 64 : 110} />
      <div className="mt-4">
        <Readings spread={spread} deckId={result.deckId} cards={result.cards} faceUp={faceUp} compact={compact} />
      </div>
    </div>
  );
}
