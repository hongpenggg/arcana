import { useCallback, useState } from 'react';
import { Link } from 'react-router';
import { createSeed, rngFromSeed } from '../../core/random.js';
import type { OmikujiResult } from '../../core/types.js';
import { Button } from '../../ui/Button.js';
import { ClassificationNote } from '../../ui/ClassificationNote.js';
import { QuestionField } from '../../ui/QuestionField.js';
import { ReadingAftermath } from '../../ui/ReadingAftermath.js';
import { RoomShell } from '../../ui/RoomShell.js';
import { Cabinet } from './Cabinet.js';
import { engine, lookup } from './engine.js';
import { ShakeBox } from './ShakeBox.js';
import { Slip } from './Slip.js';
import './styles.css';

type Stage = 'box' | 'stick' | 'slip';
type Fate = 'tied' | 'kept';

export default function OmikujiExperience() {
  const [question, setQuestion] = useState('');
  const [drawn, setDrawn] = useState<{ result: OmikujiResult; seed: string }>();
  const [stage, setStage] = useState<Stage>('box');
  const [fate, setFate] = useState<Fate>();
  const [attempt, setAttempt] = useState(0);

  // Brings the slip into view once its drawer is opened.
  const showSlip = useCallback((node: HTMLDivElement | null) => {
    node?.scrollIntoView?.({ block: 'start' });
    node?.focus({ preventScroll: true });
  }, []);

  const draw = useCallback(() => {
    const seed = createSeed();
    setDrawn({ seed, result: engine.generate(engine.defaultOptions(), rngFromSeed(seed)) });
    setStage('stick');
  }, []);

  const restart = () => {
    setDrawn(undefined);
    setStage('box');
    setFate(undefined);
    setAttempt((n) => n + 1);
  };

  const found = drawn && lookup(drawn.result);

  return (
    <RoomShell
      room="omikuji"
      title="Omikuji"
      lede="Shake the box until a numbered stick slides out, then take the slip from the drawer with the same number."
    >
      <div className="omk-room">
        {stage !== 'slip' && (
          <>
            {stage === 'box' && <QuestionField value={question} onChange={setQuestion} />}
            <ShakeBox key={attempt} number={drawn?.result.number} onShaken={draw} />
            {stage === 'box' && (
              <Button variant="quiet" onClick={draw}>
                Draw without shaking
              </Button>
            )}
            {stage === 'stick' && found && (
              <section aria-label="Drawers" className="omk-drawers">
                <p>Open drawer {found.slip.number}.</p>
                <Cabinet size={found.collection.slips.length} number={found.slip.number} onOpen={() => setStage('slip')} />
              </section>
            )}
          </>
        )}

        {stage === 'slip' && found && drawn && (
          <>
            {question && <p className="omk-asked">You asked: {question}</p>}
            <div ref={showSlip} tabIndex={-1} className="omk-taken">
              <Slip slip={found.slip} provenance={found.collection.provenance} unfold />
            </div>

            <section aria-labelledby="omk-fate" className="omk-rack-section">
              <h2 id="omk-fate">Tie it or keep it</h2>
              <p>
                At many temples and shrines people tie a slip, especially an unlucky one, to a rack and leave it
                there. A slip you are glad of may go home with you. Either is fine here.
              </p>
              <div className="omk-rack" aria-hidden="true">
                {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                  <span key={i} className="omk-knot" />
                ))}
                {fate === 'tied' && <span className="omk-knot omk-knot-new" />}
              </div>
              <p role="status">
                {fate === 'tied' && 'Your slip is tied on the rack.'}
                {fate === 'kept' && 'You have kept the slip. Save the reading below to find it again.'}
              </p>
              {!fate && (
                <div className="flex flex-wrap justify-center gap-3">
                  <Button variant="quiet" onClick={() => setFate('tied')}>
                    Tie it on the rack
                  </Button>
                  <Button variant="quiet" onClick={() => setFate('kept')}>
                    Keep the slip
                  </Button>
                </div>
              )}
            </section>

            <div className="omk-after">
              <ReadingAftermath result={drawn.result} seed={drawn.seed} question={question} method="Draw a slip" />
            </div>
            <Button variant="quiet" onClick={restart}>
              Start again
            </Button>
          </>
        )}

        <section aria-labelledby="omk-about" className="omk-about">
          <h2 id="omk-about">About these slips</h2>
          <p>
            Numbered verse lots reached Japan from China, and the hundred lots linked to the monk Ryōgen became the
            best-known temple set. The fifty slips here are a modern collection written for Arcana.{' '}
            <Link className="text-link" to="/encyclopedia/omikuji">
              Read the history and browse every slip
            </Link>
            .
          </p>
          <ClassificationNote systemId="omikuji" />
        </section>
      </div>
    </RoomShell>
  );
}
