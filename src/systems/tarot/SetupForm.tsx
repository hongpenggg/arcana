import { Link } from 'react-router';
import type { Spread, TarotDeckId } from '../../core/types.js';
import { Button } from '../../ui/Button.js';
import { QuestionField } from '../../ui/QuestionField.js';
import { SegmentedControl } from '../../ui/SegmentedControl.js';
import { offeredDeckIds } from './art.js';
import { decks } from './decks/index.js';
import { CARD_RATIO, layoutSpread } from './layout.js';

const SUGGESTIONS = ['What should I consider before deciding?', 'What am I overlooking?', 'What should I focus on this month?'];

/** The shape of a spread, drawn from the same coordinates the reading uses. */
function Diagram({ spread }: { spread: Spread }) {
  const { slots, columns, aspect } = layoutSpread(spread);
  const height = columns / aspect;
  return (
    <svg className="tarot-diagram" viewBox={`-0.1 -0.1 ${columns + 0.2} ${height + 0.2}`} aria-hidden="true">
      {slots.map((s, i) => {
        const x = (s.left / 100) * columns;
        const y = (s.top / 100) * height;
        return (
          <rect
            key={i}
            x={x + 0.04}
            y={y + 0.04}
            width={0.92}
            height={CARD_RATIO - 0.08}
            rx={0.1}
            transform={s.crossed ? `rotate(90 ${x + 0.5} ${y + CARD_RATIO / 2})` : undefined}
          />
        );
      })}
    </svg>
  );
}

export interface Setup {
  question: string;
  spread: Spread;
  deckId: TarotDeckId;
  reversals: boolean;
}

export function SetupForm({
  setup,
  spreads,
  onChange,
  onShuffle,
}: {
  setup: Setup;
  spreads: Spread[];
  onChange: (next: Partial<Setup>) => void;
  onShuffle: () => void;
}) {
  return (
    <form
      className="space-y-8"
      onSubmit={(e) => {
        e.preventDefault();
        onShuffle();
      }}
    >
      <QuestionField value={setup.question} onChange={(question) => onChange({ question })} suggestions={SUGGESTIONS} />
      <fieldset>
        <legend className="mb-2 text-lg font-bold">Spread</legend>
        <div className="tarot-spreads">
          {spreads.map((s) => (
            <label key={s.id} className="tarot-spread-choice">
              <input type="radio" name="spread" value={s.id} checked={setup.spread.id === s.id} onChange={() => onChange({ spread: s })} />
              <Diagram spread={s} />
              <span>
                <span className="block font-bold">{s.name}</span>
                <span className="block text-sm text-muted">
                  {s.positions.length === 1 ? '1 card' : `${s.positions.length} cards`}
                  {s.custom ? ', your own spread' : ''}
                  {s.description ? `. ${s.description}` : ''}
                </span>
              </span>
            </label>
          ))}
        </div>
        <p className="mt-2">
          <Link className="text-link inline-flex min-h-touch items-center" to="/spreads">
            Design your own spread
          </Link>
        </p>
      </fieldset>
      {offeredDeckIds().length > 1 && (
        <SegmentedControl
          label="Deck"
          options={offeredDeckIds().map((id) => ({ value: id, label: decks[id].name }))}
          value={setup.deckId}
          onChange={(deckId) => onChange({ deckId })}
        />
      )}
      <div>
        <label className="flex min-h-touch items-center gap-3 font-bold">
          <input type="checkbox" className="h-6 w-6" checked={setup.reversals} onChange={(e) => onChange({ reversals: e.target.checked })} />
          Use reversed cards
        </label>
        <p className="max-w-reading text-sm text-on-ground-muted">
          Off unless you turn it on. When on, each card has an independent 1 in 2 chance of landing upside down, as if half
          the pack had been turned before shuffling.
        </p>
      </div>
      <Button type="submit">Shuffle the pack</Button>
    </form>
  );
}
