import type { TarotDeckId } from '../../core/types.js';
import { CardImage } from '../../ui/CardImage.js';
import { cardArt } from './art.js';
import { decks } from './decks/index.js';

/** The app's own card back: a double frame and an eight-pointed star. */
export function CardBack() {
  return (
    <svg className="tarot-back" viewBox="0 0 100 173" aria-hidden="true" preserveAspectRatio="none">
      <rect x="1" y="1" width="98" height="171" rx="7" className="tarot-back-ground" />
      <rect x="7" y="7" width="86" height="159" rx="4" className="tarot-back-line" />
      <rect x="11" y="11" width="78" height="151" rx="2" className="tarot-back-line" />
      <path
        className="tarot-back-star"
        d="M50 50 L55 75 L76 61 L62 81 L87 86.5 L62 92 L76 112 L55 98 L50 123 L45 98 L24 112 L38 92 L13 86.5 L38 81 L24 61 L45 75Z"
      />
      <circle cx="50" cy="86.5" r="6" className="tarot-back-ground" />
    </svg>
  );
}

export function CardFace({
  deckId,
  cardId,
  reversed = false,
  eager = false,
  large = false,
  grid = false,
}: {
  deckId: TarotDeckId;
  cardId: string;
  reversed?: boolean;
  eager?: boolean;
  large?: boolean;
  /** A tile among many: the browser may take the smallest file. */
  grid?: boolean;
}) {
  const title = decks[deckId].card(cardId)?.title ?? cardId;
  const alt = `${title}${reversed ? ', reversed' : ''}, ${decks[deckId].shortName} card`;
  const art = cardArt(deckId, cardId);
  // Detail views ask for the larger file.
  const src = large ? art?.file2x : art?.file;
  // Grid tiles are 154-184 CSS px wide; dense screens still get the 420px file.
  const srcSet = grid && art ? `${art.fileSmall} ${art.widthSmall}w, ${art.file} ${art.width}w` : undefined;
  return (
    <span className={reversed ? 'tarot-face tarot-face-reversed' : 'tarot-face'}>
      {src ? (
        <CardImage
          src={src}
          srcSet={srcSet}
          sizes={srcSet ? '11.5rem' : undefined}
          alt={alt}
          fallbackLabel={title}
          loading={eager ? 'eager' : 'lazy'}
          className="tarot-art"
        />
      ) : (
        <span role="img" aria-label={alt} className="tarot-blank">
          {title}
        </span>
      )}
    </span>
  );
}
