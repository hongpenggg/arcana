import { useCallback, useRef, useState } from 'react';
import { Link } from 'react-router';
import { createSeed, rngFromSeed } from '../../core/random.js';
import type { KauCimResult, Rng } from '../../core/types.js';
import { Button } from '../../ui/Button.js';
import { ClassificationNote } from '../../ui/ClassificationNote.js';
import { QuestionField } from '../../ui/QuestionField.js';
import { ReadingAftermath } from '../../ui/ReadingAftermath.js';
import { RoomShell } from '../../ui/RoomShell.js';
import { SegmentedControl } from '../../ui/SegmentedControl.js';
import { hanNumber } from '../omikuji/numerals.js';
import { Blocks } from './Blocks.js';
import { Cylinder } from './Cylinder.js';
import { collections, guandi } from './data.js';
import { engine, lookup } from './engine.js';
import { CUSTOMS_NOTE, MAX_THROWS, OUTCOMES, throwBlocks, type Throw } from './jiaobei.js';
import { LotMeaning, LotPaper } from './LotPaper.js';
import './styles.css';

interface Drawing {
  seed: string;
  rng: Rng;
  result: KauCimResult;
}

type Stage = 'shaking' | 'fallen' | 'lot';

export default function KauCimExperience() {
  const [question, setQuestion] = useState('');
  const [collectionId, setCollectionId] = useState(guandi.id);
  const [stage, setStage] = useState<Stage>('shaking');
  const [shaken, setShaken] = useState(false);
  const [throws, setThrows] = useState<Throw[]>([]);
  const [attempt, setAttempt] = useState(0);
  const [drawing, setDrawing] = useState<Drawing>();
  const pending = useRef<Drawing | null>(null);
  // Brings the paper lot into view once it is taken; on a phone the button sits far below it.
  const showLot = useCallback((node: HTMLDivElement | null) => {
    node?.scrollIntoView?.({ block: 'start' });
    node?.focus({ preventScroll: true });
  }, []);

  // The lot is fixed by the seed made at the first shake; later throws continue the same stream.
  const shake = () => {
    if (pending.current) return;
    const seed = createSeed();
    const rng = rngFromSeed(seed);
    pending.current = { seed, rng, result: engine.generate({ collectionId }, rng) };
    setShaken(true);
  };

  const fall = () => {
    if (!pending.current) return;
    setDrawing(pending.current);
    setStage('fallen');
  };

  const skip = () => {
    shake();
    fall();
  };

  const restart = () => {
    pending.current = null;
    setDrawing(undefined);
    setThrows([]);
    setShaken(false);
    setStage('shaking');
    setAttempt((n) => n + 1);
  };

  const throwOnce = () => {
    if (drawing) setThrows([...throws, throwBlocks(drawing.rng)]);
  };

  const found = drawing && lookup(drawing.result);
  const result: KauCimResult | undefined =
    drawing && (throws.length > 0 ? { ...drawing.result, jiaobei: throws } : drawing.result);
  const latest = throws.at(-1);
  const chosen = collections.find((c) => c.id === collectionId) ?? guandi;

  return (
    <RoomShell
      room="kaucim"
      title={
        <>
          Kau cim <span lang="zh-Hant">求籤</span>
        </>
      }
      lede="Hold your question in mind and shake the cylinder until one stick falls. Its number names your lot."
    >
      <div className="kc-room">
        {stage !== 'lot' && (
          <div className="kc-hall">
            <Cylinder key={attempt} fallen={stage === 'fallen'} onShake={shake} onFallen={fall} />

            {stage === 'shaking' && (
              <div className="kc-side">
                <SegmentedControl
                  label="Collection"
                  value={collectionId}
                  onChange={setCollectionId}
                  options={collections.map((c) => ({ value: c.id, label: c.name, disabled: shaken }))}
                />
                <p>{chosen.label}</p>
                <QuestionField value={question} onChange={setQuestion} />
                <Button variant="quiet" onClick={skip}>
                  Let a stick fall now
                </Button>
              </div>
            )}

            {stage === 'fallen' && found && (
              <div className="kc-side">
                <div className="kc-stick">
                  <span lang="zh-Hant">第{hanNumber(found.lot.number)}籤</span>
                  <span>{found.lot.number}</span>
                </div>
                <p role="status">A stick has fallen: lot {found.lot.number}.</p>

                <section aria-labelledby="kc-jiaobei" className="kc-jiaobei">
                  <h2 id="kc-jiaobei">
                    Moon blocks <span lang="zh-Hant">筊杯</span>
                  </h2>
                  <p>
                    Optional. Many worshippers throw two crescent blocks to ask whether this is the lot meant for them.
                    One flat and one round side up is yes (聖筊), both flat is laughing (笑筊), both round is no (陰筊).
                  </p>
                  <p className="kc-credit">{CUSTOMS_NOTE}</p>
                  {latest && <Blocks throwResult={latest} />}
                  <p role="status" className="kc-outcome">
                    {latest &&
                      `Throw ${throws.length}: ${OUTCOMES[latest.outcome].chinese}, ${OUTCOMES[latest.outcome].faces}. ${OUTCOMES[latest.outcome].meaning}.`}
                  </p>
                  {latest && latest.outcome !== 'sheng' && (
                    <p>You might shake for another lot, throw again, or read this one anyway. The choice is yours.</p>
                  )}
                  <div className="flex flex-wrap gap-3">
                    <Button variant="quiet" onClick={throwOnce} disabled={throws.length >= MAX_THROWS}>
                      Throw the blocks
                    </Button>
                    {latest && latest.outcome !== 'sheng' && (
                      <Button variant="quiet" onClick={restart}>
                        Shake for another lot
                      </Button>
                    )}
                  </div>
                </section>

                <Button onClick={() => setStage('lot')}>Take the paper lot</Button>
              </div>
            )}
          </div>
        )}

        {stage === 'lot' && found && drawing && result && (
          <>
            {question && <p>You asked: {question}</p>}
            <div className="kc-reading" ref={showLot} tabIndex={-1}>
              <LotPaper collection={found.collection} lot={found.lot} />
              <LotMeaning collection={found.collection} lot={found.lot} />
            </div>
            {latest && (
              <p>
                Last throw of the blocks: {OUTCOMES[latest.outcome].chinese}, {OUTCOMES[latest.outcome].meaning}.
              </p>
            )}
            <div className="kc-after">
              <ReadingAftermath result={result} seed={drawing.seed} question={question} method="Shake the cylinder" />
            </div>
            <Button variant="quiet" onClick={restart}>
              Start again
            </Button>
          </>
        )}

        <section aria-labelledby="kc-about" className="kc-about">
          <h2 id="kc-about">A living practice</h2>
          <p>
            People ask for lots in temples in Singapore and across the Chinese diaspora today. Each temple keeps its own
            set, and an interpreter there may help read it. This page cannot stand in for that.{' '}
            <Link className="text-link" to="/encyclopedia/kaucim">
              Read the history and browse the lots
            </Link>
            .
          </p>
          <ClassificationNote systemId="kaucim" />
        </section>
      </div>
    </RoomShell>
  );
}
