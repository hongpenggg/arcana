import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { createSeed, rngFromSeed } from '../../core/random.js';
import type { ResultOf, Spread } from '../../core/types.js';
import { listSpreads } from '../../storage/spreads.js';
import { Button } from '../../ui/Button.js';
import { ClassificationNote } from '../../ui/ClassificationNote.js';
import { ReadingAftermath } from '../../ui/ReadingAftermath.js';
import { RoomShell } from '../../ui/RoomShell.js';
import { useReducedMotion } from '../../ui/useReducedMotion.js';
import { canonicalSpread, engine, isTarotSpread } from './engine.js';
import { Fan } from './Fan.js';
import { Readings } from './Readings.js';
import { SetupForm, type Setup } from './SetupForm.js';
import { SpreadBoard, type SpreadBoardProps } from './SpreadBoard.js';
import { builtInSpread, SPREADS } from './spreads.js';
import './styles.css';

interface Reading {
  seed: string;
  result: ResultOf<'tarot'>;
  /** Places in the fan already taken. Its length is the number of cards dealt. */
  picked: number[];
  faceUp: boolean[];
}

type Phase = 'choose' | 'draw' | 'turn' | 'done';

const COACH: Record<Phase, string> = {
  choose:
    'Your first reading. Three cards are chosen for you: past, present and future. Type a question if you like, then press “Shuffle the pack”.',
  draw: 'Pick any three cards from the fan, one at a time. Each lands in the next position, starting with the past.',
  turn: 'Tap a card to turn it over. Read its meaning against the name of its position: the same card says something different in “Past” and in “Future”.',
  done: 'Now read the three as one sentence. Which card surprised you, and which did you expect? You can save the reading below.',
};

export default function TarotExperience() {
  const [params, setParams] = useSearchParams();
  const tutorial = params.get('tutorial') === '1';
  const wanted = tutorial ? 'three-card' : params.get('spread');
  const [custom, setCustom] = useState<Spread[]>([]);
  const [setup, setSetup] = useState<Setup>(() => ({
    question: '',
    spread: (wanted && builtInSpread(wanted)) || (SPREADS[1] as Spread),
    deckId: 'rws',
    reversals: false,
  }));
  const [reading, setReading] = useState<Reading>();
  const [flight, setFlight] = useState<SpreadBoardProps['flight']>();
  const reduced = useReducedMotion();
  const status = useRef<HTMLHeadingElement>(null);
  const chosen = useRef(false);

  useEffect(() => {
    let live = true;
    listSpreads()
      .then((saved) => {
        if (!live) return;
        const usable = saved
          .map(({ id, name, description, positions }) => ({ id, name, description, positions, custom: true }))
          .filter((s) => isTarotSpread(s));
        setCustom(usable);
        const asked = usable.find((s) => s.id === wanted);
        if (asked && !chosen.current) setSetup((now) => ({ ...now, spread: asked }));
      })
      // Saved spreads are an extra; the built-in ones work without storage.
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [wanted]);

  const shuffled = reading !== undefined;
  useEffect(() => {
    if (shuffled) status.current?.focus();
  }, [shuffled]);

  const shuffle = () => {
    const seed = createSeed();
    const result = engine.generate({ deckId: setup.deckId, spread: setup.spread, reversalsEnabled: setup.reversals }, rngFromSeed(seed));
    setFlight(undefined);
    setReading({ seed, result, picked: [], faceUp: result.cards.map(() => false) });
  };

  const total = reading?.result.cards.length ?? 0;
  const dealt = reading?.picked.length ?? 0;
  const turned = reading?.faceUp.filter(Boolean).length ?? 0;
  const phase: Phase = !reading ? 'choose' : dealt < total ? 'draw' : turned < total ? 'turn' : 'done';
  const spread = reading ? canonicalSpread(reading.result.spread) : setup.spread;

  const pick = (index: number, from: DOMRect, byKeyboard: boolean) => {
    if (!reading || dealt >= total || reading.picked.includes(index)) return;
    if (!reduced) setFlight({ index: dealt, from });
    setReading({ ...reading, picked: [...reading.picked, index] });
    // The fan goes after the last card, so keyboard focus moves up to the spread.
    if (byKeyboard && dealt + 1 === total) status.current?.focus();
  };

  const drawForMe = () => {
    if (!reading) return;
    const picked = [...reading.picked];
    for (let i = 0; picked.length < total; i++) if (!picked.includes(i)) picked.push(i);
    setFlight(undefined);
    setReading({ ...reading, picked });
    // This button goes too once the spread is full.
    status.current?.focus();
  };

  const turn = (index: number) => {
    if (!reading || index >= dealt) return;
    if (reading.faceUp[index]) {
      const node = document.getElementById(`tarot-reading-${index}`);
      node?.focus();
      node?.scrollIntoView?.({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
      return;
    }
    setReading({ ...reading, faceUp: reading.faceUp.map((up, i) => up || i === index) });
  };

  const turnAll = () => {
    if (reading) setReading({ ...reading, faceUp: reading.faceUp.map(() => true) });
  };

  const leaveTutorial = () => {
    const next = new URLSearchParams(params);
    next.delete('tutorial');
    setParams(next, { replace: true });
  };

  return (
    <RoomShell room="tarot" title="Tarot" lede="Choose a spread, shuffle, and draw your cards from the pack.">
      <div className="space-y-8">
        {tutorial && (
          <aside className="panel tarot-coach" aria-label="Guided first reading">
            <p aria-live="polite">{COACH[phase]}</p>
            <Button variant="quiet" onClick={leaveTutorial}>
              Leave the tutorial
            </Button>
          </aside>
        )}

        {!reading ? (
          <SetupForm
            setup={setup}
            spreads={[...SPREADS, ...custom]}
            onChange={(next) => {
              if (next.spread) chosen.current = true;
              setSetup((now) => ({ ...now, ...next }));
            }}
            onShuffle={shuffle}
          />
        ) : (
          <>
            <section aria-label="Your spread" className="space-y-4">
              <h2 ref={status} tabIndex={-1} className="text-2xl">
                {spread.name}
              </h2>
              <p aria-live="polite" className="tarot-gold font-bold">
                {phase === 'draw' ? `${dealt} of ${total} drawn` : `${turned} of ${total} turned over`}
              </p>
              {setup.question && <p className="max-w-reading">Your question: {setup.question}</p>}
              <SpreadBoard
                spread={spread}
                deckId={reading.result.deckId}
                cards={reading.result.cards.slice(0, dealt)}
                faceUp={reading.faceUp}
                onSelect={turn}
                flight={flight}
              />
              <div className="flex flex-wrap justify-center gap-3">
                {phase === 'turn' && <Button onClick={turnAll}>Turn all over</Button>}
                <Button variant="quiet" onClick={() => setReading(undefined)}>
                  Start again
                </Button>
              </div>
            </section>

            {phase === 'draw' && (
              <section aria-label="The pack" className="space-y-3">
                <h3 className="text-xl">Next: {spread.positions[dealt]?.name}</h3>
                <p className="max-w-reading text-sm text-on-ground-muted">
                  {spread.positions[dealt]?.description} The order was fixed when the pack was shuffled: whichever card you
                  touch, you are dealt the next one from the top.
                </p>
                <Fan picked={new Set(reading.picked)} onPick={pick} />
                <p className="text-center">
                  <Button onClick={drawForMe}>Draw for me</Button>
                </p>
              </section>
            )}

            {dealt > 0 && (
              <section aria-label="Meanings">
                <h2 className="mb-3 text-2xl">Meanings</h2>
                <Readings
                  spread={spread}
                  deckId={reading.result.deckId}
                  cards={reading.result.cards.slice(0, dealt)}
                  faceUp={reading.faceUp}
                  onTurn={turn}
                />
              </section>
            )}

            {phase === 'done' && (
              <ReadingAftermath result={reading.result} seed={reading.seed} question={setup.question} method={spread.name} />
            )}
          </>
        )}

        <section aria-label="About tarot" className="space-y-3">
          <p className="max-w-reading">
            Tarot began in fifteenth-century Italy as a card game. Fortune-telling with it dates from late eighteenth-century
            France, and the pictures most readers know were drawn by Pamela Colman Smith in 1909.
          </p>
          <ClassificationNote systemId="tarot" />
          <p>
            <Link className="text-link inline-flex min-h-touch items-center" to="/encyclopedia/tarot">
              All 78 cards and the decks
            </Link>
          </p>
        </section>
      </div>
    </RoomShell>
  );
}
