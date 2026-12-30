import { lazy, Suspense, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import { createSeed, rngFromSeed } from '../../core/random.js';
import { Button, ClassificationNote, QuestionField, ReadingAftermath, RoomShell, SourceList } from '../../ui/index.js';
import { castLines, STALKS_USED, toResult, type CastMethod, type LineCast } from './cast.js';
import { Coins } from './Coins.js';
import { Figure } from './Figure.js';
import { lineName } from './reading.js';
import { isChanging } from './relations.js';
import { IChingSources } from './sourceIds.js';
import { Stalks } from './Stalks.js';
import './styles.css';

// The result view carries the book's text, so it is fetched once a cast begins, not with the room.
const loadResultView = () => import('./ResultView.js');
const ResultView = lazy(loadResultView);

const METHODS: { id: CastMethod; name: string; how: string }[] = [
  {
    id: 'coins',
    name: 'Three coins',
    how: 'Toss three coins six times. Heads counts 3 and tails 2, and each total of 6, 7, 8 or 9 is one line, built from the bottom. A moving line of either kind comes up one time in eight.',
  },
  {
    id: 'yarrow',
    name: 'Yarrow stalks',
    how: 'The slower way. Fifty stalks, one laid aside; three times for every line the heap is divided, counted off in fours and reduced. The odds are uneven: an old yang line is three times as likely as an old yin.',
  },
];

const LINE_KIND = { 6: 'old yin, broken and changing', 7: 'young yang, solid', 8: 'young yin, broken', 9: 'old yang, solid and changing' };

interface Session {
  seed: string;
  method: CastMethod;
  casts: LineCast[];
  question: string;
}

export default function Experience() {
  const [question, setQuestion] = useState('');
  const [method, setMethod] = useState<CastMethod>('coins');
  const [session, setSession] = useState<Session>();
  const [done, setDone] = useState(0);
  /** Changes finished within the line being cast (yarrow only). */
  const [step, setStep] = useState(0);
  const desk = useRef<HTMLDivElement>(null);

  const result = useMemo(() => session && toResult(session.method, session.casts), [session]);

  const begin = () => {
    // Fetched while the lines are cast; if it fails here, rendering it tries again and reports the error.
    loadResultView().catch(() => undefined);
    const seed = createSeed();
    setSession({ seed, method, question: question.trim(), casts: castLines(method, rngFromSeed(seed)) });
    setDone(0);
    setStep(0);
  };
  const restart = () => {
    setSession(undefined);
    setDone(0);
    setStep(0);
  };
  const finishLine = () => {
    setDone((d) => d + 1);
    setStep(0);
  };
  // The button just used may disappear, so keep keyboard focus on the desk.
  const keepFocus = () => desk.current?.focus();

  if (!session || !result) {
    return (
      <RoomShell room="iching" title="I Ching" lede="The Book of Changes. Six lines, cast from the bottom up, some of them already moving.">
        <div className="ic-start">
          <p className="ic-name ic-name-title" lang="zh-Hant" aria-hidden="true">
            易經
          </p>
          <div className="min-w-0 space-y-6">
            <QuestionField value={question} onChange={setQuestion} />
            <fieldset>
              <legend className="font-display text-xl">How will you cast?</legend>
              {METHODS.map((m) => (
                <label key={m.id} className="ic-method" htmlFor={`ic-method-${m.id}`}>
                  <input id={`ic-method-${m.id}`} type="radio" name="ic-method" value={m.id} checked={method === m.id} onChange={() => setMethod(m.id)} />
                  <span className="ic-method-name">{m.name}</span>
                  <span className="ic-method-how">{m.how}</span>
                </label>
              ))}
            </fieldset>
            <Button onClick={begin}>{method === 'coins' ? 'Take up the coins' : 'Lay out the stalks'}</Button>
            <section className="max-w-reading">
              <h2 className="font-display text-xl">About the book</h2>
              <p className="mt-2">
                The core of the Changes began as a diviner’s manual in the Western Zhou period. Commentaries added over the
                following centuries made it one of the Confucian classics and a work of philosophy about how situations turn into
                one another. Browse <Link to="/encyclopedia/iching">all 64 hexagrams</Link>.
              </p>
              <div className="mt-4">
                <ClassificationNote systemId="iching" />
              </div>
              <details className="ic-details">
                <summary>Sources</summary>
                <SourceList ids={IChingSources} />
              </details>
            </section>
          </div>
        </div>
      </RoomShell>
    );
  }

  const { casts } = session;
  const complete = done === 6;
  const current = casts[done];
  const last = casts[done - 1];
  const changes = current?.changes;
  const shownChange = step > 0 ? changes?.[step - 1] : undefined;
  const lines = casts.slice(0, done).map((c) => c.value);
  const announcement = last
    ? `${lineName(done)}: ${last.value}, ${LINE_KIND[last.value]}.`
    : 'No lines yet.';

  return (
    <RoomShell room="iching" title="I Ching">
      {session.question && <p className="ic-question">You asked: {session.question}</p>}
      {!complete ? (
        <div className="ic-desk">
          <div className="ic-work" ref={desk} tabIndex={-1} role="group" aria-label="Casting">
            <h2 className="font-display text-2xl">
              {lineName(done + 1)} of six
            </h2>
            {session.method === 'coins' ? (
              <>
                <Coins values={last?.trace} toss={done} />
                <p className="ic-sum">
                  {last ? `${last.trace.join(' + ')} = ${last.value}, ${LINE_KIND[last.value]}` : 'Three coins, ready.'}
                </p>
                <div className="flex flex-wrap gap-3">
                  <Button
                    onClick={() => {
                      finishLine();
                      keepFocus();
                    }}
                  >
                    Toss the coins
                  </Button>
                </div>
              </>
            ) : (
              <>
                <Stalks change={shownChange} remaining={STALKS_USED} />
                <ol className="ic-aside" aria-label="Stalks set aside for this line">
                  {[0, 1, 2].map((i) => (
                    <li key={i}>
                      Change {i + 1}: {i < step ? `${changes![i]!.setAside} set aside` : 'to come'}
                    </li>
                  ))}
                </ol>
                {last && step === 0 && (
                  <p className="ic-sum">
                    The last line: {casts[done - 1]!.value * 4} stalks left, divided by 4, gives {last.value}, {LINE_KIND[last.value]}.
                  </p>
                )}
                <div className="flex flex-wrap gap-3">
                  <Button
                    onClick={() => {
                      // The third change completes the line.
                      if (step === 2) finishLine();
                      else setStep(step + 1);
                      keepFocus();
                    }}
                  >
                    {step === 2 ? 'Divide, and draw the line' : 'Divide the heap'}
                  </Button>
                  <Button
                    variant="quiet"
                    onClick={() => {
                      finishLine();
                      keepFocus();
                    }}
                  >
                    Cast this line
                  </Button>
                </div>
              </>
            )}
            <div className="flex flex-wrap gap-3">
              <Button
                variant="quiet"
                onClick={() => {
                  setDone(6);
                  setStep(0);
                }}
              >
                Cast the rest
              </Button>
              <Button variant="quiet" onClick={restart}>
                Start again
              </Button>
            </div>
          </div>
          <div className="ic-sheet">
            <Figure lines={lines} label="Your hexagram so far" brush />
            <p className="text-sm text-muted">
              ○ marks a moving solid line, × a moving broken one. {done} of 6 lines drawn.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-10">
          <Suspense fallback={<p>Opening the book…</p>}>
            <ResultView result={result} animate />
            <ReadingAftermath
              result={result}
              seed={session.seed}
              question={session.question}
              method={session.method}
            />
          </Suspense>
          <Button variant="quiet" onClick={restart}>
            Start again
          </Button>
        </div>
      )}
      <p className="sr-only" role="status">
        {announcement}
        {complete && ` The hexagram is complete${casts.some((c) => isChanging(c.value)) ? ', with moving lines' : ''}.`}
      </p>
    </RoomShell>
  );
}
