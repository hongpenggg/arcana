import { useState } from 'react';
import { Link } from 'react-router';
import { createSeed, rngFromSeed } from '../../core/random.js';
import type { ResultOf } from '../../core/types.js';
import { Button, buttonClass, ClassificationNote, QuestionField, ReadingAftermath, RoomShell } from '../../ui/index.js';
import { chartFromStrokes, NODE_IDS, NODE_NAMES, type NodeId } from './chart.js';
import { figureFor, ROW_NAMES } from './data.js';
import { Derivation } from './Derivation.js';
import { Dots } from './Dots.js';
import { engine, LINE_COUNT } from './engine.js';
import ResultView from './ResultView.js';
import { Counted, StrikeLine } from './Sand.js';
import { Shield } from './Shield.js';
import './styles.css';

const MOTHERS = 4;
const DERIVED = NODE_IDS.slice(MOTHERS);

function Tray({ strokes, struck, onStruck }: { strokes: number[]; struck: number; onStruck: () => void }) {
  return (
    <ol className="geo-tray" aria-label="Sixteen lines in the sand, four to each Mother">
      {[0, 1, 2, 3].map((m) => {
        const first = m * 4;
        const done = struck >= first + 4;
        return (
          <li key={m} className="geo-group">
            <div>
              <p className="geo-group-name">{NODE_NAMES[NODE_IDS[m] as NodeId]}</p>
              <ol>
                {ROW_NAMES.map((row, r) => {
                  const i = first + r;
                  return (
                    <li key={row} className="geo-line">
                      {i < struck ? <Counted count={strokes[i] as number} /> : i === struck ? <StrikeLine key={i} number={i + 1} onStruck={onStruck} /> : <span className="geo-waiting" />}
                    </li>
                  );
                })}
              </ol>
            </div>
            <div className="geo-born">
              {done && (
                <>
                  <Dots pattern={figureFor(strokes.slice(first, first + 4).map((n) => (n % 2 ? 1 : 2)) as [1 | 2, 1 | 2, 1 | 2, 1 | 2]).pattern} />
                  <span>{figureFor(strokes.slice(first, first + 4).map((n) => (n % 2 ? 1 : 2)) as [1 | 2, 1 | 2, 1 | 2, 1 | 2]).name}</span>
                </>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

interface Cast {
  seed: string;
  result: ResultOf<'geomancy'>;
}

export default function GeomancyExperience() {
  const [question, setQuestion] = useState('');
  const [cast, setCast] = useState<Cast>();
  const [struck, setStruck] = useState(0);
  const [raised, setRaised] = useState(false);
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<NodeId>('m1');

  const begin = () => {
    const seed = createSeed();
    setCast({ seed, result: engine.generate(engine.defaultOptions(), rngFromSeed(seed)) });
  };
  const restart = () => {
    setCast(undefined);
    setStruck(0);
    setRaised(false);
    setStep(0);
    setSelected('m1');
  };

  const chart = cast && chartFromStrokes(cast.result.strokes);
  const complete = step >= DERIVED.length;
  const revealed = new Set(NODE_IDS.slice(0, MOTHERS + step));

  return (
    <RoomShell room="geomancy" title="Geomancy" lede="Strike sixteen lines of points in the sand. Odd or even, they become four figures, and the rest of the chart follows from those four.">
      {!cast && (
        <div className="space-y-6">
          <QuestionField value={question} onChange={setQuestion} suggestions={['What should I understand about this undertaking?', 'What helps and what hinders here?']} />
          <Button onClick={begin}>Smooth the sand</Button>
          <section className="max-w-reading space-y-2" aria-label="History">
            <h2 className="text-2xl">The science of the sand</h2>
            <p>
              Arabic writers called this ʿilm al-raml. It was practised across the medieval Islamic world, reached Latin Europe in the
              twelfth century, and was taken up there with astrological additions.
            </p>
            <p>
              <Link className="text-link" to="/encyclopedia/geomancy">
                Read the history and the sixteen figures
              </Link>
            </p>
          </section>
          <ClassificationNote systemId="geomancy" />
        </div>
      )}

      {cast && !raised && (
        <div className="space-y-5">
          <p className="max-w-reading">
            {struck < LINE_COUNT
              ? `Line ${struck + 1} of ${LINE_COUNT}. Your strokes set the pace only: how many points each line holds was fixed by this reading’s random seed when you smoothed the sand.`
              : 'All sixteen lines are counted. The four Mothers stand beside them.'}
          </p>
          <div className="flex flex-wrap gap-3">
            {struck < LINE_COUNT ? (
              <Button variant="quiet" onClick={() => setStruck(LINE_COUNT)}>
                Strike the rest for me
              </Button>
            ) : (
              <Button onClick={() => setRaised(true)}>Raise the shield</Button>
            )}
            <Button variant="quiet" onClick={restart}>
              Start again
            </Button>
          </div>
          <Tray strokes={cast.result.strokes} struck={struck} onStruck={() => setStruck((n) => n + 1)} />
        </div>
      )}

      {cast && chart && raised && !complete && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <Button
              onClick={() => {
                setSelected(DERIVED[step] as NodeId);
                setStep(step + 1);
              }}
            >
              Next step
            </Button>
            <Button variant="quiet" onClick={() => setStep(DERIVED.length)}>
              Show the full chart
            </Button>
            <p>
              Next: the {NODE_NAMES[DERIVED[step] as NodeId]}. {step} of {DERIVED.length} made.
            </p>
          </div>
          <div className="geo-board">
            <Shield chart={chart} revealed={revealed} selected={selected} fresh={step ? DERIVED[step - 1] : undefined} onSelect={setSelected} />
            <div className="panel geo-panel" aria-live="polite">
              <Derivation chart={chart} id={selected} strokes={cast.result.strokes} animate />
            </div>
          </div>
        </div>
      )}

      {cast && raised && complete && (
        <div className="space-y-8">
          {question && <p className="max-w-reading italic">You asked: {question}</p>}
          <ResultView result={cast.result} />
          <ReadingAftermath result={cast.result} seed={cast.seed} question={question} method="Shield chart" />
          <button type="button" className={buttonClass('quiet')} onClick={restart}>
            Start again
          </button>
        </div>
      )}
    </RoomShell>
  );
}
