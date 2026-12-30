import { useEffect, useState, type FormEvent } from 'react';
import type { LenormandResult, TarotResult } from '../../core/types.js';
import { CardFace as LenormandCard } from '../../systems/lenormand/CardFace.js';
import LenormandResultView from '../../systems/lenormand/ResultView.js';
import { CardFace as TarotCard } from '../../systems/tarot/CardFace.js';
import { canonicalSpread } from '../../systems/tarot/engine.js';
import TarotResultView from '../../systems/tarot/ResultView.js';
import { Button } from '../../ui/Button.js';
import { loadRoomFonts } from '../../ui/fonts.js';
import { QuestionField } from '../../ui/QuestionField.js';
import { ReadingAftermath } from '../../ui/ReadingAftermath.js';
import { RoomShell } from '../../ui/RoomShell.js';
import { SegmentedControl } from '../../ui/SegmentedControl.js';
import { castFor } from '../crossroads/session.js';

type System = 'tarot' | 'lenormand';
interface Laid {
  seed: string;
  result: TarotResult | LenormandResult;
}

function Table({ result }: { result: Laid['result'] }) {
  const spread = result.systemId === 'tarot' ? canonicalSpread(result.spread) : undefined;
  const places =
    result.systemId === 'tarot'
      ? result.cards.map((c, i) => ({
          key: c.cardId,
          label: spread!.positions[i]!.name,
          card: <TarotCard deckId={result.deckId} cardId={c.cardId} reversed={c.reversed} eager />,
        }))
      : result.cards.map((n, i) => ({ key: String(n), label: ['First', 'Centre', 'Last'][i]!, card: <LenormandCard n={n} /> }));
  return (
    <div data-room={result.systemId} className="room rounded-lg p-3 sm:p-6">
      <ol className="grid grid-cols-3 gap-2 sm:gap-4">
        {places.map((p) => (
          <li key={p.key} className="flex flex-col items-center gap-2 text-center text-sm [&_img]:h-auto [&_img]:w-full [&_.len-card]:max-w-full">
            <span>{p.label}</span>
            {p.card}
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function InterpretPage() {
  const [system, setSystem] = useState<System>('tarot');
  const [question, setQuestion] = useState('');
  const [laid, setLaid] = useState<Laid>();
  const [own, setOwn] = useState('');
  const [compared, setCompared] = useState(false);
  const [laying, setLaying] = useState(false);

  useEffect(() => loadRoomFonts(system), [system]);

  const lay = async () => {
    setLaying(true);
    try {
      const cast = await castFor(system);
      setLaid({ seed: cast.seed, result: cast.result as Laid['result'] });
    } finally {
      setLaying(false);
    }
  };

  const compare = (e: FormEvent) => {
    e.preventDefault();
    if (own.trim()) setCompared(true);
  };

  const restart = () => {
    setLaid(undefined);
    setOwn('');
    setCompared(false);
  };

  return (
    <RoomShell room="atlas" title="Read it yourself" lede="Lay three cards and say what you see before anyone tells you what they mean.">
      {!laid ? (
        <div className="max-w-reading space-y-5">
          <SegmentedControl
            label="Cards"
            options={[
              { value: 'tarot', label: 'Tarot: past, present, future' },
              { value: 'lenormand', label: 'Lenormand: line of three' },
            ]}
            value={system}
            onChange={setSystem}
          />
          <QuestionField value={question} onChange={setQuestion} />
          <Button onClick={() => void lay()} disabled={laying}>
            Lay the cards
          </Button>
        </div>
      ) : (
        <div className="max-w-3xl">
          {question.trim() && <p className="mb-4 max-w-reading text-lg [overflow-wrap:anywhere]">{question.trim()}</p>}
          {!compared ? (
            <>
              <Table result={laid.result} />
              <form onSubmit={compare} className="mt-6 max-w-reading">
                <label htmlFor="own-reading" className="block font-bold">
                  Your reading
                </label>
                <p id="own-reading-hint" className="text-sm text-on-ground-muted">
                  What do you notice? How do the three connect? There is no mark for this.
                </p>
                <textarea
                  id="own-reading"
                  className="field mt-2"
                  rows={6}
                  maxLength={4000}
                  aria-describedby="own-reading-hint"
                  value={own}
                  onChange={(e) => setOwn(e.target.value)}
                />
                <Button type="submit" className="mt-3" disabled={!own.trim()}>
                  Compare with the traditional meanings
                </Button>
              </form>
            </>
          ) : (
            <>
              <section aria-labelledby="yours" className="panel max-w-reading p-4">
                <h2 id="yours" className="text-xl">
                  Your reading
                </h2>
                <p className="mt-2 whitespace-pre-wrap [overflow-wrap:anywhere]">{own}</p>
                <p className="mt-3 text-sm text-muted">
                  Save to Grimoire below keeps this in the notes of the entry. Until then it stays on this page only.
                </p>
              </section>
              <section aria-labelledby="theirs" className="mt-8">
                <h2 id="theirs" className="text-2xl">
                  The traditional meanings
                </h2>
                <p className="mt-1 max-w-reading text-on-ground-muted">
                  Where you saw something else, ask which part of the picture led you there. Neither side is a fact about the
                  future.
                </p>
                <div className="mt-4">
                  {laid.result.systemId === 'tarot' ? (
                    <div data-room="tarot" className="room rounded-lg p-3 sm:p-6">
                      <TarotResultView result={laid.result} />
                    </div>
                  ) : (
                    <LenormandResultView result={laid.result} />
                  )}
                </div>
              </section>
              <ReadingAftermath result={laid.result} seed={laid.seed} question={question} method={laid.result.systemId === 'tarot' ? canonicalSpread(laid.result.spread).name : 'Line of three'}
                notes={own}
              />
            </>
          )}
          <Button variant="quiet" className="mt-6" onClick={restart}>
            Lay new cards
          </Button>
        </div>
      )}
    </RoomShell>
  );
}
