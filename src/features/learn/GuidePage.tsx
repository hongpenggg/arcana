/** Arcana editorial: the beginner's guide. */
import { Link } from 'react-router';
import { RoomShell } from '../../ui/RoomShell.js';

const SECTIONS = [
  ['systems', 'What divination systems are'],
  ['reading', 'How to read well'],
  ['tarot', 'Tarot basics'],
  ['limits', 'Honest limits'],
] as const;

export default function GuidePage() {
  return (
    <RoomShell room="atlas" title="Beginner’s guide" lede="Enough to start, and enough to stay sensible about it.">
      <nav aria-label="In this guide">
        <ul className="flex flex-wrap gap-x-6">
          {SECTIONS.map(([id, title]) => (
            <li key={id}>
              <a href={`#${id}`} className="text-link inline-flex min-h-touch items-center">
                {title}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <article className="prose-room mt-4 text-[1.0625rem] leading-relaxed [&_h2]:mt-10 [&_h2]:text-2xl">
        <h2 id="systems">What divination systems are</h2>
        <p>
          A divination system has two parts. One is a way of getting something you did not choose: shuffled cards, tossed
          coins, a numbered stick, marks counted in sand. The other is a body of meanings to read it with. The first part is
          chance. The second is made by people, and it changes between authors, schools and centuries.
        </p>
        <p>
          The systems here are not versions of one another. Some build an answer from several parts, such as a tarot spread
          or a geomantic chart. Others hand you one written text, such as an omikuji slip. Their histories differ too:
          some are living religious practice, some began as games, and some casting methods are recent. Each room says which
          is which.
        </p>

        <h2 id="reading">How to read well</h2>
        <ul>
          <li>Ask an open question. “What should I consider about this move?” gives you more to work with than “Will it go well?”</li>
          <li>Look before you look up. Say what is in the picture or the verse, then check the traditional meaning.</li>
          <li>Read each symbol in its place: the position in a spread, the line that changes, the card next door.</li>
          <li>Notice what you were hoping to hear, and give the other reading a fair turn.</li>
          <li>Let it be a miss. A reading that does not fit is a normal result.</li>
          <li>Draw once. Repeating a question until the answer pleases you only tells you what you wanted.</li>
        </ul>

        <h2 id="tarot">Tarot basics</h2>
        <p>
          A standard tarot pack has 78 cards. Twenty-two are the Major Arcana: the trumps and the Fool. The other 56 are
          the Minor Arcana, in four suits of fourteen: ten numbered cards and four court cards.
        </p>
        <ul>
          <li>Wands: energy, ambition and making things.</li>
          <li>Cups: feeling and relationships.</li>
          <li>Swords: thought, argument and difficulty.</li>
          <li>Pentacles: money, work and the physical world.</li>
        </ul>
        <p>
          Those suit themes come from the modern reading tradition around the Rider-Waite-Smith pack of 1909, not from the
          fifteenth-century game. Reversed cards, turned upside down, are an optional convention: readers take them as the
          meaning blocked, turned inward or overdone.
        </p>
        <p>
          Begin with one card, or with three read in order. <Link to="/oracles/tarot?tutorial=1" className="text-link">Try the guided first reading</Link>, or{' '}
          <Link to="/learn/interpret" className="text-link">write your own reading before seeing any meanings</Link>.
        </p>

        <h2 id="limits">Honest limits</h2>
        <p>
          There is no good evidence that any of these systems predicts events. The draw does not know your question. When a
          reading feels accurate, remember that meanings are broad, that people are good at finding themselves in them, and
          that hits are easier to remember than misses.
        </p>
        <p>
          A reading can still be useful: it puts an unexpected angle on the table and asks you to answer it. The judgement
          stays yours. Do not use a reading to decide about your health, money, legal position or safety, or to work out
          what another person secretly thinks. For those, ask someone qualified, or ask the person.
        </p>
        <p>
          The optional AI interpretation is written from the symbols drawn and the meanings shown here. It can be wrong, and
          it has no more knowledge of your future than the cards do.
        </p>
      </article>
    </RoomShell>
  );
}
