import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { LenormandResult } from '../../core/types.js';
import { SegmentedControl } from '../../ui/SegmentedControl.js';
import { CardFace } from './CardFace.js';
import { readPair } from './combinations.js';
import { getCard } from './data.js';
import { Balance, CardMeaning } from './LineReading.js';
import { personLabel } from './names.js';
import { band, cellOf, closingCards, corners, distance, houseOf, indexAt, knights, LAYOUTS, linesFrom, neighbours, type Layout } from './tableau.js';

type Mark = 'chosen' | 'row' | 'col' | 'diag' | 'knight';
const MARK_TAG: Record<Mark, string> = { chosen: 'chosen', row: 'row', col: 'col', diag: 'diag', knight: 'knight' };
const MARK_WORDS: Record<Mark, string> = {
  chosen: 'selected',
  row: 'in the same row',
  col: 'in the same column',
  diag: 'on a diagonal',
  knight: 'a knight’s move away',
};

function marksFor(index: number, layout: Layout): Map<number, Mark> {
  const marks = new Map<number, Mark>();
  const l = linesFrom(index, layout);
  for (const i of [...l.before, ...l.after]) marks.set(i, 'row');
  for (const i of [...l.above, ...l.below]) marks.set(i, 'col');
  for (const i of Object.values(l.diagonals).flat()) marks.set(i, 'diag');
  for (const i of knights(index, layout)) marks.set(i, 'knight');
  marks.set(index, 'chosen');
  return marks;
}

interface Props {
  result: LenormandResult;
  compact?: boolean;
  neutral?: boolean;
}

export function TableauReading({ result, compact = false, neutral: startNeutral = false }: Props) {
  const { cards, significator } = result;
  const [layout, setLayout] = useState<Layout>('8x4+4');
  const [chosen, setChosen] = useState(() => (significator ? cards.indexOf(significator) : 0));
  const [neutral, setNeutral] = useState(startNeutral);
  const cells = useRef<(HTMLButtonElement | null)[]>([]);
  const marks = marksFor(chosen, layout);
  const { columns } = LAYOUTS[layout];
  const scroller = useRef<HTMLDivElement>(null);

  // On a narrow screen, start with the table slid to the selected card without moving the page.
  useEffect(() => {
    const box = scroller.current;
    const button = cells.current[chosen];
    if (!box || !button) return;
    const offset = button.getBoundingClientRect().left - box.getBoundingClientRect().left;
    box.scrollLeft += offset - (box.clientWidth - button.clientWidth) / 2;
  }, [chosen, layout]);

  const cardName = (n: number): string =>
    significator && (n === 28 || n === 29) ? personLabel(n, significator, neutral) : getCard(n).name;
  const at = (i: number) => cardName(cards[i]!);
  const list = (positions: number[]) => (positions.length ? positions.map(at).join(', ') : 'none');

  const grid = (
    <ul className="len-grid" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
      {cards.map((n, i) => {
        const { row, col } = cellOf(i, layout);
        const mark = marks.get(i);
        const style = { gridRow: row + 1, gridColumn: col + 1 };
        const house = getCard(houseOf(i)).name;
        if (compact) {
          return (
            <li key={n} style={style} className={n === significator ? 'len-cell len-mark-chosen' : 'len-cell'}>
              <CardFace n={n} label={`${getCard(n).name} in the house of the ${house}`} />
            </li>
          );
        }
        return (
          <li key={n} style={style} className={`len-cell ${mark ? `len-mark-${mark}` : ''}`}>
            <button
              type="button"
              ref={(el) => {
                cells.current[i] = el;
              }}
              tabIndex={i === chosen ? 0 : -1}
              aria-pressed={i === chosen}
              aria-label={`${cardName(n)}, row ${row + 1} column ${col + 1}, house of the ${house}${mark && i !== chosen ? `, ${MARK_WORDS[mark]}` : ''}`}
              onClick={() => setChosen(i)}
              onKeyDown={(e) => move(e, i)}
            >
              <CardFace n={n} />
              <span className="len-house">{house} house</span>
              {mark && <span className="len-tag">{MARK_TAG[mark]}</span>}
            </button>
          </li>
        );
      })}
    </ul>
  );

  function move(e: KeyboardEvent, from: number) {
    const step = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
    if (!step) return;
    e.preventDefault();
    const { row, col } = cellOf(from, layout);
    const next = indexAt(row + step[0]!, col + step[1]!, layout);
    if (next !== null) {
      setChosen(next);
      cells.current[next]?.focus();
    }
  }

  const frame = corners(layout);
  const closing = closingCards(layout);
  const sig = significator ? cards.indexOf(significator) : null;

  const framing = (
    <section>
      <h3 className="text-xl">Corners{closing.length ? ' and closing cards' : ''}</h3>
      <p>
        <strong>The four corners</strong> frame the matter: {list(frame)}.
      </p>
      {closing.length > 0 && (
        <>
          <p>
            <strong>The last four cards</strong> are read as a closing sentence: {list(closing)}.
          </p>
          <ul className="list-disc pl-5">
            {closing.slice(1).map((i) => (
              <li key={i}>
                {at(i - 1)} and {at(i)}: {readPair(cards[i - 1]!, cards[i]!).meaning}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );

  if (compact) {
    return (
      <div className="len-compact">
        {significator && sig !== null && (
          <p>
            {getCard(significator).name} stands for the person asking, in the house of the {getCard(houseOf(sig)).name}.
          </p>
        )}
        <div className="len-scroller" role="group" aria-label="Grand Tableau">
          {grid}
        </div>
        {framing}
      </div>
    );
  }

  const { row, col } = cellOf(chosen, layout);
  const card = getCard(cards[chosen]!);
  const lines = linesFrom(chosen, layout);
  const house = getCard(houseOf(chosen));
  const d = sig === null ? null : distance(sig, chosen, layout);

  return (
    <div className="space-y-8">
      <div className="len-controls">
        <SegmentedControl
          label="Layout"
          options={[
            { value: '8x4+4' as const, label: 'Eight across and four' },
            { value: '9x4' as const, label: 'Nine across (variation)' },
          ]}
          value={layout}
          onChange={setLayout}
        />
        {significator && (
          <SegmentedControl
            label="Person cards are called"
            options={[
              { value: 'traditional' as const, label: 'Man and Woman' },
              { value: 'neutral' as const, label: 'You and the other (modern)' },
            ]}
            value={neutral ? ('neutral' as const) : ('traditional' as const)}
            onChange={(v) => setNeutral(v === 'neutral')}
          />
        )}
        <label className="block">
          <span className="mb-1 block font-bold">Go to a card</span>
          <select className="field" value={chosen} onChange={(e) => setChosen(Number(e.target.value))}>
            {cards
              .map((n, i) => ({ n, i }))
              .sort((a, b) => a.n - b.n)
              .map(({ n, i }) => (
                <option key={n} value={i}>
                  {n}. {cardName(n)}
                </option>
              ))}
          </select>
        </label>
      </div>

      <div className="len-overview">
        <div className="len-map" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }} aria-hidden="true">
          {cards.map((n, i) => {
            const c = cellOf(i, layout);
            const mark = marks.get(i);
            return (
              <span
                key={n}
                className={`${mark ? `len-mark-${mark}` : ''} ${n === significator ? 'len-map-you' : ''}`}
                style={{ gridRow: c.row + 1, gridColumn: c.col + 1 }}
              >
                {n}
              </span>
            );
          })}
        </div>
        <ul className="len-legend" aria-label="Key to the highlights">
          {(['chosen', 'row', 'col', 'diag', 'knight'] as const).map((m) => (
            <li key={m}>
              <span className={`len-swatch len-mark-${m}`} aria-hidden="true" />
              {m === 'chosen' ? 'Selected card' : MARK_WORDS[m].replace(/^./, (ch) => ch.toUpperCase())}
            </li>
          ))}
        </ul>
      </div>

      <p className="len-hint">Choose any card. Arrow keys move between cards, and on a small screen the table slides sideways.</p>
      <div ref={scroller} className="len-scroller len-table" role="group" aria-label="Grand Tableau">
        {grid}
      </div>

      <section className="len-sentence" aria-live="polite">
        <h2 className="text-2xl">
          {cardName(card.n)} in the house of the {house.name}
        </h2>
        <p className="len-meaning">
          {house.n === card.n
            ? `${card.name} is at home, so its own meaning is underlined.`
            : `Read ${card.name} against the theme of the house: ${house.keywords.join(', ')}.`}
        </p>
        <p>{card.traditional}</p>
        <p>
          Row {row + 1}, column {col + 1}.
          {d !== null && sig !== chosen && (
            <>
              {' '}
              {d} {d === 1 ? 'step' : 'steps'} from {cardName(significator!)}: {band(d) === 'middle' ? 'neither near nor far.' : band(d) === 'near' ? `near. ${card.near}` : `far. ${card.far}`}
            </>
          )}
        </p>

        <h3 className="mt-4 text-xl">Touching cards</h3>
        <ul className="list-disc pl-5">
          {neighbours(chosen, layout).map((i) => (
            <li key={i}>
              <strong>{at(i)}:</strong> {readPair(card.n, cards[i]!).meaning}
            </li>
          ))}
        </ul>
        <h3 className="mt-4 text-xl">Lines through this card</h3>
        <dl className="len-lines">
          <dt>Behind, to the left (often read as past)</dt>
          <dd>{list(lines.before)}</dd>
          <dt>Ahead, to the right (often read as coming)</dt>
          <dd>{list(lines.after)}</dd>
          <dt>Above (on the mind)</dt>
          <dd>{list(lines.above)}</dd>
          <dt>Below (underfoot, in hand)</dt>
          <dd>{list(lines.below)}</dd>
          <dt>Diagonals, outward</dt>
          <dd>
            Up left: {list(lines.diagonals.upLeft)}. Up right: {list(lines.diagonals.upRight)}. Down left: {list(lines.diagonals.downLeft)}. Down
            right: {list(lines.diagonals.downRight)}.
          </dd>
          <dt>Knight’s moves (a modern-school technique)</dt>
          <dd>{list(knights(chosen, layout))}</dd>
        </dl>
        <p className="text-sm text-muted">
          What left, right, above and below stand for differs between readers. Near means touching and far means three or more steps: that
          measure is Arcana’s own.
        </p>
      </section>

      {framing}
      <Balance cards={cards} />

      <details>
        <summary>All thirty-six cards, house by house</summary>
        <ol className="len-pairlist">
          {cards.map((n, i) => (
            <li key={n}>
              <strong>{getCard(i + 1).name} house:</strong> {cardName(n)}, {getCard(n).keywords.join(', ')}
            </li>
          ))}
        </ol>
      </details>
      <CardMeaning n={card.n} heading="Selected card" />
    </div>
  );
}
