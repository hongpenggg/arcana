import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { createSeed, rngFromSeed } from '../../core/random.js';
import { Button, ClassificationNote, QuestionField, ReadingAftermath, RoomShell, SegmentedControl } from '../../ui/index.js';
import { runeById } from './data.js';
import { COUNTS, engine, layCloth, METHOD_NAMES, POSITIONS, type Method } from './engine.js';
import ResultView from './ResultView.js';
import { Stave } from './Stave.js';
import './styles.css';

type Hand = 'reach' | 'cast';

export default function RunesExperience() {
  const [question, setQuestion] = useState('');
  const [method, setMethod] = useState<Method>('three');
  const [hand, setHand] = useState<Hand>('reach');
  const [reversals, setReversals] = useState(false);
  const [seed, setSeed] = useState<string>();
  const [picks, setPicks] = useState<number[]>([]);

  const cloth = useMemo(() => (seed ? layCloth(reversals, rngFromSeed(seed)) : []), [seed, reversals]);
  const count = COUNTS[method];
  const done = seed !== undefined && picks.length === count;
  const result = useMemo(
    () => (done ? engine.generate({ method, reversals }, rngFromSeed(seed)) : undefined),
    [done, method, reversals, seed],
  );

  const restart = () => {
    setSeed(undefined);
    setPicks([]);
  };
  const next = POSITIONS[method][picks.length];

  return (
    <RoomShell room="runes" title="Runes" lede="Twenty-four pine staves, one for each rune of the Elder Futhark. The letters are old. This way of reading them is modern.">
      {!seed && (
        <div className="space-y-6">
          <QuestionField value={question} onChange={setQuestion} suggestions={['What should I pay attention to now?', 'What am I working with here?']} />
          <SegmentedControl
            label="How many runes"
            value={method}
            onChange={setMethod}
            options={(Object.keys(COUNTS) as Method[]).map((m) => ({ value: m, label: METHOD_NAMES[m] }))}
          />
          <ul className="max-w-reading text-sm">
            {POSITIONS[method].map((p) => (
              <li key={p.name}>
                <strong>{p.name}.</strong> {p.description}
              </li>
            ))}
          </ul>
          <SegmentedControl
            label="How to take them"
            value={hand}
            onChange={setHand}
            options={[
              { value: 'reach', label: 'Reach into the cloth' },
              { value: 'cast', label: 'Cast them and turn some over' },
            ]}
          />
          <label className="flex min-h-touch max-w-reading items-center gap-3">
            <input type="checkbox" className="h-5 w-5" checked={reversals} onChange={(e) => setReversals(e.target.checked)} />
            <span>Read reversed runes (a modern convention, off by default)</span>
          </label>
          <Button onClick={() => setSeed(createSeed())}>{hand === 'reach' ? 'Open the cloth' : 'Cast the staves'}</Button>
          <p className="max-w-reading">
            <Link className="text-link" to="/encyclopedia/runes">
              Read the history and all 24 runes
            </Link>
          </p>
          <ClassificationNote systemId="runes" />
        </div>
      )}

      {seed && (
        <div className="space-y-6">
          <p role="status">
            {next
              ? `${hand === 'reach' ? 'Draw' : 'Turn over'} a stave for “${next.name}”. ${picks.length} of ${count} taken.`
              : `All ${count} taken.`}
          </p>
          {!done && (
            <>
              <div className={`rn-cloth is-${hand}`} role="group" aria-label={hand === 'reach' ? 'Stave ends in the cloth' : 'Staves lying face down'}>
                {cloth.map((_, i) => {
                  const taken = picks.includes(i);
                  return (
                    <button
                      key={i}
                      type="button"
                      className="rn-blind"
                      disabled={taken}
                      aria-label={`Stave ${i + 1}${taken ? ', taken' : ''}`}
                      style={hand === 'cast' ? { rotate: `${((i * 47) % 61) - 30}deg` } : { translate: `0 ${(i * 7) % 11}px` }}
                      onClick={() => setPicks((p) => (p.length < count && !p.includes(i) ? [...p, i] : p))}
                    />
                  );
                })}
              </div>
              <p className="max-w-reading text-sm">
                The seed fixed the order of the runes before you touched the cloth. Your first stave is the first rune in that order, whichever one you take, and so on.
              </p>
              <ol className="rn-taken" aria-label="Taken so far">
                {picks.map((p, i) => {
                  const stave = cloth[i]!;
                  return (
                    <li key={p}>
                      <Stave rune={stave.rune} reversed={stave.reversed} animate />
                      <span>
                        {POSITIONS[method][i]!.name}: {runeById.get(stave.rune.id)!.name}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </>
          )}
          {result && (
            <div className="space-y-8">
              {question && <p className="max-w-reading italic">You asked: {question}</p>}
              <ResultView result={result} />
              <ReadingAftermath result={result} seed={seed} question={question} method={METHOD_NAMES[method]} />
            </div>
          )}
          <Button variant="quiet" onClick={restart}>
            Start again
          </Button>
        </div>
      )}
    </RoomShell>
  );
}
