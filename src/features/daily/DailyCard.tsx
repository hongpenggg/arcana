/** Today's card, drawn once and large: the picture on one side, what it says beside it. */
import { useEffect } from 'react';
import { Link } from 'react-router';
import type { TarotResult } from '../../core/types.js';
import { CardFace } from '../../systems/tarot/CardFace.js';
import { decks } from '../../systems/tarot/decks/index.js';
import { entryPath } from '../../systems/tarot/paths.js';
import '../../systems/tarot/styles.css';
import { WaiteQuote } from '../../systems/tarot/WaiteQuote.js';
import { loadRoomFonts } from '../../ui/fonts.js';

export function DailyCard({ result, turning }: { result: TarotResult; turning: boolean }) {
  useEffect(() => loadRoomFonts('tarot'), []);
  const drawn = result.cards[0];
  const card = drawn && decks[result.deckId].card(drawn.cardId);
  if (!drawn || !card) return null;
  const { cardId, reversed } = drawn;
  return (
    <article data-room="tarot" aria-labelledby="todays-card" className="daily-card">
      <div className={turning ? 'daily-art daily-turn' : 'daily-art'}>
        <CardFace deckId={result.deckId} cardId={cardId} reversed={reversed} eager large />
      </div>
      <div className="min-w-0 max-w-reading">
        <h2 id="todays-card" className="text-3xl sm:text-4xl">
          {card.title}
          {reversed && ', reversed'}
        </h2>
        <p className="mt-2 text-lg text-on-ground-muted">
          {(reversed ? card.keywords.reversed : card.keywords.upright).join(', ')}
        </p>
        <p className="mt-4 text-lg">{reversed ? card.reversed : card.upright}</p>
        <h3 className="mt-6 text-xl">The picture</h3>
        <p className="mt-2">{card.visual}</p>
        <p className="mt-2">{card.symbolism}</p>
        {result.deckId === 'rws' && <WaiteQuote cardId={cardId} reversed={reversed} />}
        <p className="mt-4">
          <Link className="text-link inline-flex min-h-touch items-center" to={entryPath(result.deckId, cardId)}>
            Read more about {card.title}
          </Link>
        </p>
      </div>
    </article>
  );
}
