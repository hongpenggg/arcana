import { Link } from 'react-router';
import { buttonClass } from '../../ui/Button.js';
import { RoomShell } from '../../ui/RoomShell.js';
import { SourceList } from '../../ui/SourceList.js';
import { artFor, PICTURE_CREDIT } from './art.js';
import { CardFace } from './PlayingCard.js';
import { CHAPTERS } from './history.js';
import { buildDeck, cardName, type Card } from './scarto/cards.js';
import './games.css';

const DECK = new Map(buildDeck().map((c) => [c.id, c]));

export default function HistoryPage() {
  return (
    <RoomShell
      room="games"
      title="Tarot was a game first"
      lede="For more than three hundred years people played tricks with these cards before anyone wrote that they held ancient secrets."
    >
      <Link to="/learn/tarocchi" className={buttonClass('primary', 'mb-10')}>
        Learn to play Scarto
      </Link>
      <ol className="timeline">
        {CHAPTERS.map((chapter) => (
          <li key={chapter.title}>
            <p className="when">{chapter.when}</p>
            <article>
              <h2 className="text-2xl">{chapter.title}</h2>
              {chapter.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
              {chapter.cards?.ids.every((id) => artFor(DECK.get(id) as Card)) && (
                <figure className="example-row">
                  <ul>
                    {chapter.cards.ids.map((id) => {
                      const card = DECK.get(id) as Card;
                      return (
                        <li key={id}>
                          <span role="img" aria-label={cardName(card)} className="pictured block">
                            <CardFace card={card} />
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                  <figcaption>
                    {chapter.cards.caption} {PICTURE_CREDIT}
                  </figcaption>
                </figure>
              )}
              <details>
                <summary>Sources for this passage</summary>
                <SourceList ids={chapter.sourceIds} />
              </details>
            </article>
          </li>
        ))}
      </ol>
    </RoomShell>
  );
}
