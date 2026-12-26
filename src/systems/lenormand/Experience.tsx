import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { createSeed, rngFromSeed } from '../../core/random.js';
import type { LenormandMethod, LenormandResult, Spread } from '../../core/types.js';
import { getPreferences } from '../../storage/preferences.js';
import { listSpreads } from '../../storage/spreads.js';
import { Button } from '../../ui/Button.js';
import { QuestionField } from '../../ui/QuestionField.js';
import { ReadingAftermath } from '../../ui/ReadingAftermath.js';
import { RoomShell } from '../../ui/RoomShell.js';
import { SegmentedControl } from '../../ui/SegmentedControl.js';
import { SkipAnimation } from '../../ui/SkipAnimation.js';
import { useReducedMotion } from '../../ui/useReducedMotion.js';
import { History, Neighbours } from './About.js';
import { CardBack } from './CardFace.js';
import { CUSTOM_MAX, CUSTOM_MIN, engine, METHOD_NAMES, positionName } from './engine.js';
import { LineReading } from './LineReading.js';
import { TableauReading } from './TableauReading.js';
import './styles.css';

const SHUFFLE_MS = 1100;
type Phase = 'setup' | 'shuffling' | 'laying' | 'revealed';

const usable = (s: Spread) => s.positions.length >= CUSTOM_MIN && s.positions.length <= CUSTOM_MAX;

export default function LenormandExperience() {
  const [params] = useSearchParams();
  const wanted = params.get('spread');
  const reduced = useReducedMotion();

  const [question, setQuestion] = useState('');
  const [method, setMethod] = useState<LenormandMethod>('line-3');
  const [significator, setSignificator] = useState<28 | 29>(29);
  const [neutral, setNeutral] = useState(false);
  const [spreads, setSpreads] = useState<Spread[]>([]);
  const [spreadId, setSpreadId] = useState('');
  const [phase, setPhase] = useState<Phase>('setup');
  const [reading, setReading] = useState<{ seed: string; result: LenormandResult }>();
  const [laid, setLaid] = useState(0);
  const status = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let live = true;
    listSpreads()
      .then((all) => {
        if (!live) return;
        const mine = all.filter(usable);
        setSpreads(mine);
        const asked = mine.find((s) => s.id === wanted);
        if (asked) setMethod('custom-line');
        setSpreadId((asked ?? mine[0])?.id ?? '');
      })
      .catch(() => {
        // Storage is blocked: the built-in lines still work.
      });
    return () => {
      live = false;
    };
  }, [wanted]);

  useEffect(() => {
    if (phase !== 'shuffling') return;
    const timer = setTimeout(() => setPhase('laying'), SHUFFLE_MS);
    return () => clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'setup') status.current?.focus();
  }, [phase]);

  const spread = spreads.find((s) => s.id === spreadId);

  const shuffle = () => {
    const seed = createSeed();
    const result = engine.generate(
      { method, ...(method === 'grand-tableau' ? { significator } : {}), ...(method === 'custom-line' ? { spread } : {}) },
      rngFromSeed(seed),
    );
    setReading({ seed, result });
    setLaid(0);
    setPhase(reduced || getPreferences().skipAnimations ? 'laying' : 'shuffling');
  };

  const restart = () => {
    setPhase('setup');
    setReading(undefined);
  };

  const total = reading?.result.cards.length ?? 0;
  const tableau = reading?.result.method === 'grand-tableau';

  return (
    <RoomShell room="lenormand" title="Lenormand" lede="Thirty-six plain pictures. Lay them side by side and read them as a sentence.">
      <div className="space-y-10">
        {phase === 'setup' && (
          <div className="space-y-6">
            <QuestionField
              value={question}
              onChange={setQuestion}
              suggestions={['What should I understand about work just now?', 'How do things stand between us?']}
            />
            <SegmentedControl
              label="How to lay the cards"
              options={(['line-3', 'line-5', 'grand-tableau', 'custom-line'] as const).map((m) => ({
                value: m,
                label: METHOD_NAMES[m],
                disabled: m === 'custom-line' && spreads.length === 0,
              }))}
              value={method}
              onChange={setMethod}
            />
            {spreads.length === 0 && (
              <p className="text-sm">
                To lay your own line, first{' '}
                <Link className="text-link" to="/spreads">
                  make a spread with {CUSTOM_MIN} to {CUSTOM_MAX} positions
                </Link>
                .
              </p>
            )}
            {method === 'custom-line' && spreads.length > 0 && (
              <label className="block max-w-sm">
                <span className="mb-1 block font-bold">Your spread</span>
                <select className="field" value={spreadId} onChange={(e) => setSpreadId(e.target.value)}>
                  {spreads.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.positions.length} cards)
                    </option>
                  ))}
                </select>
              </label>
            )}
            {method === 'grand-tableau' && (
              <div className="space-y-4">
                <SegmentedControl
                  label="Names for the person cards"
                  options={[
                    { value: 'traditional' as const, label: 'Man and Woman (traditional)' },
                    { value: 'neutral' as const, label: 'You and the other person (modern)' },
                  ]}
                  value={neutral ? ('neutral' as const) : ('traditional' as const)}
                  onChange={(v) => setNeutral(v === 'neutral')}
                />
                <SegmentedControl
                  label="Which card stands for you?"
                  options={[
                    { value: '29' as const, label: neutral ? 'Card 29' : 'Woman' },
                    { value: '28' as const, label: neutral ? 'Card 28' : 'Man' },
                  ]}
                  value={String(significator) as '28' | '29'}
                  onChange={(v) => setSignificator(v === '28' ? 28 : 29)}
                />
              </div>
            )}
            <div className="len-deal">
              <div className="len-deck" aria-hidden="true">
                <CardBack />
              </div>
              <Button onClick={shuffle} disabled={method === 'custom-line' && !spread}>
                Shuffle the deck
              </Button>
            </div>
          </div>
        )}

        {reading && phase !== 'setup' && (
          <div ref={status} tabIndex={-1} className="len-status">
            {phase === 'shuffling' && (
              <div className="len-deal">
                <div className="len-deck len-shuffling" aria-hidden="true">
                  <CardBack />
                  <CardBack />
                  <CardBack />
                </div>
                <p role="status">Shuffling.</p>
                <SkipAnimation onSkip={() => setPhase('laying')} />
              </div>
            )}

            {phase === 'laying' && (
              <div className="space-y-5">
                <p role="status">
                  {laid} of {total} {total === 1 ? 'card' : 'cards'} laid, face down.
                </p>
                <div className="flex flex-wrap gap-3">
                  {laid < total ? (
                    <>
                      {!tableau && <Button onClick={() => setLaid(laid + 1)}>Lay the next card</Button>}
                      <Button variant={tableau ? 'primary' : 'quiet'} onClick={() => setLaid(total)}>
                        Lay all {total}
                      </Button>
                    </>
                  ) : (
                    <Button onClick={() => setPhase('revealed')}>Turn the cards over</Button>
                  )}
                </div>
                <ol className={tableau ? 'len-facedown len-facedown-tableau' : 'len-facedown'}>
                  {reading.result.cards.map((n, i) => (
                    <li key={n}>
                      <span className="len-place">{i < laid ? <CardBack /> : null}</span>
                      {!tableau && <span className="text-sm">{positionName(reading.result, i)}</span>}
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {phase === 'revealed' && (
              <div className="space-y-10">
                <p role="status" className="sr-only">
                  The cards are turned: {engine.summarise(reading.result).headline}.
                </p>
                {question.trim() && <p className="max-w-reading italic">“{question.trim()}”</p>}
                {tableau ? (
                  <TableauReading result={reading.result} neutral={neutral} />
                ) : (
                  <LineReading result={reading.result} />
                )}
                <ReadingAftermath
                  result={reading.result}
                  seed={reading.seed}
                  question={question}
                  method={engine.summarise(reading.result).method}
                />
                <Button variant="quiet" onClick={restart}>
                  Start again
                </Button>
              </div>
            )}
          </div>
        )}

        <Neighbours />
        <History />
      </div>
    </RoomShell>
  );
}
