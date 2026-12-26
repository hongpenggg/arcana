import { Link } from 'react-router';
import { ClassificationNote } from '../../ui/ClassificationNote.js';
import { SourceList } from '../../ui/SourceList.js';
import { HISTORY, HISTORY_SOURCE_IDS } from './data.js';

export function Neighbours() {
  return (
    <details className="len-note">
      <summary>Why neighbouring cards change each other</summary>
      <p>
        A Lenormand picture is deliberately plain: a letter, a ship, a house. Alone it names a subject and little else. Its neighbour
        narrows it, as one word narrows another in a sentence.
      </p>
      <p>
        The first card is usually the subject and the second describes it. Letter then Ship is a message from far away. Ship then Letter is a
        journey that has to do with papers.
      </p>
      <p>
        Longer lines work outward from the centre: the middle card is the matter, the cards beside it describe it, and the two ends can be
        read as a pair. In the Grand Tableau the same idea becomes distance, so what touches a card colours it strongly and what lies far off
        hardly at all. Schools differ on the details, and many of the named techniques are recent.
      </p>
    </details>
  );
}

export function History() {
  return (
    <section className="len-note">
      <h2 className="text-2xl">Where the cards come from</h2>
      {HISTORY.map((p) => (
        <p key={p}>{p}</p>
      ))}
      <p>
        <Link className="text-link" to="/encyclopedia/lenormand">
          Read about all 36 cards in the encyclopedia
        </Link>
      </p>
      <p>The card pictures are original Arcana artwork, drawn for this app. They are not copies of a historical deck.</p>
      <details>
        <summary>Sources</summary>
        <SourceList ids={HISTORY_SOURCE_IDS} />
      </details>
      <div className="mt-4">
        <ClassificationNote systemId="lenormand" />
      </div>
    </section>
  );
}
