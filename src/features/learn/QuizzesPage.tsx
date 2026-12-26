import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { createSeed, rngFromSeed } from '../../core/random.js';
import { Button } from '../../ui/Button.js';
import { Modal } from '../../ui/Modal.js';
import { RoomShell } from '../../ui/RoomShell.js';
import { SourceList } from '../../ui/SourceList.js';
import { toStorageError } from '../../storage/errors.js';
import { recordAnswer, resetProgress, topicProgress, type TopicProgress } from './achievements.js';
import { makeRound, TOPICS, type Question, type Topic } from './quiz.js';
import { Plate } from './Visual.js';

type Progress = Partial<Record<Topic['id'], TopicProgress>>;

function Round({
  topic,
  questions,
  onAnswer,
  onDone,
}: {
  topic: Topic;
  questions: Question[];
  onAnswer: (itemId: string, correct: boolean) => void;
  onDone: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<number>();
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), [index]);

  const q = questions[index];
  if (!q) {
    return (
      <div className="panel max-w-reading p-6">
        <h2 ref={heading} tabIndex={-1} className="text-2xl">
          Round finished
        </h2>
        <p className="mt-2">
          You answered {score} of {questions.length} correctly. What you missed will come up again.
        </p>
        <Button className="mt-4" onClick={onDone}>
          Choose another round
        </Button>
      </div>
    );
  }

  const right = choice === q.answer;
  const check = (e: FormEvent) => {
    e.preventDefault();
    if (choice === undefined || checked) return;
    setChecked(true);
    if (right) setScore((s) => s + 1);
    onAnswer(q.itemId, right);
  };
  const next = () => {
    setIndex(index + 1);
    setChoice(undefined);
    setChecked(false);
  };

  return (
    <div className="panel max-w-3xl p-4 sm:p-8">
      <h2 ref={heading} tabIndex={-1} className="text-xl">
        {topic.name}, question {index + 1} of {questions.length}
      </h2>
      {q.visual && (
        <div className="mt-4">
          <Plate visual={q.visual} />
        </div>
      )}
      <form onSubmit={check} className="mt-4">
        <fieldset disabled={checked}>
          <legend className="max-w-reading text-lg font-bold">{q.prompt}</legend>
          <div className="mt-3 grid gap-2">
            {q.choices.map((c, i) => {
              const mark = !checked ? '' : i === q.answer ? 'Right answer' : i === choice ? 'Your answer, not right' : '';
              return (
                <label
                  key={`${index}-${c}`}
                  className={`flex min-h-touch items-center gap-3 rounded-md border px-3 py-2 ${
                    mark === 'Right answer' ? 'border-2 border-accent font-bold' : mark ? 'border-2 border-dashed border-ink' : 'border-rule'
                  }`}
                >
                  <input
                    type="radio"
                    name={`choice-${index}`}
                    className="h-5 w-5 shrink-0 accent-[color:var(--accent)]"
                    checked={choice === i}
                    onChange={() => setChoice(i)}
                  />
                  <span className="flex-1">{c}</span>
                  {mark && (
                    <span className="text-sm">
                      <span aria-hidden="true">{i === q.answer ? '✓ ' : '✗ '}</span>
                      {mark}
                    </span>
                  )}
                </label>
              );
            })}
          </div>
        </fieldset>
        {!checked && (
          <Button type="submit" className="mt-4" disabled={choice === undefined}>
            Check answer
          </Button>
        )}
      </form>
      <div role="status">
        {checked && (
          <div className="mt-4 max-w-reading space-y-2 border-t border-rule pt-4">
            <p className="text-lg font-bold">{right ? 'Correct.' : `Not quite. The answer is ${q.choices[q.answer]}.`}</p>
            <p>{q.explanation}</p>
          </div>
        )}
      </div>
      {checked && (
        <div className="mt-3 max-w-reading">
          {q.sourceIds && <SourceList ids={q.sourceIds} />}
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <Button onClick={next}>{index + 1 === questions.length ? 'Finish the round' : 'Next question'}</Button>
            {q.link && (
              <Link to={q.link.to} target="_blank" className="text-link inline-flex min-h-touch items-center">
                {q.link.label} (opens in a new tab)
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function QuizzesPage() {
  const [progress, setProgress] = useState<Progress>({});
  const [round, setRound] = useState<{ topic: Topic; questions: Question[] }>();
  const [problem, setProblem] = useState<string>();
  const [confirming, setConfirming] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const found = await Promise.all(TOPICS.map(async (t) => [t.id, await topicProgress(t)] as const));
      setProgress(Object.fromEntries(found));
    } catch (e) {
      setProblem(`${toStorageError(e).message} You can still play; progress will not be kept.`);
    }
  }, []);
  useEffect(() => void refresh(), [refresh]);

  const start = (topic: Topic) =>
    setRound({ topic, questions: makeRound(topic, rngFromSeed(createSeed()), progress[topic.id]?.known) });

  const answer = (topic: Topic, itemId: string, correct: boolean) => {
    recordAnswer(topic, itemId, correct).then(
      (p) => setProgress((all) => ({ ...all, [topic.id]: p })),
      (e: unknown) => setProblem(toStorageError(e).message),
    );
  };

  const reset = async () => {
    setConfirming(false);
    try {
      await resetProgress(TOPICS);
      await refresh();
    } catch (e) {
      setProblem(toStorageError(e).message);
    }
  };

  return (
    <RoomShell room="atlas" title="Knowledge quizzes" lede="Short rounds of up to eight questions. No timer and no scores to beat.">
      {problem && (
        <p role="alert" className="panel mb-4 max-w-reading p-4 font-bold">
          {problem}
        </p>
      )}
      {round ? (
        <>
          <Round
            key={round.questions.map((q) => q.itemId).join()}
            topic={round.topic}
            questions={round.questions}
            onAnswer={(item, correct) => answer(round.topic, item, correct)}
            onDone={() => setRound(undefined)}
          />
          <Button variant="quiet" className="mt-4" onClick={() => setRound(undefined)}>
            Leave this round
          </Button>
        </>
      ) : (
        <>
          <ul className="max-w-3xl divide-y divide-rule border-y border-rule">
            {TOPICS.map((t) => {
              const p = progress[t.id];
              return (
                <li key={t.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div className="min-w-0 flex-1 basis-64">
                    <h2 className="text-xl">{t.name}</h2>
                    <p className="text-on-ground-muted">{t.description}</p>
                    <p className="text-sm">
                      {p?.earned ? (
                        <strong>Learned: {t.achievement}</strong>
                      ) : (
                        `${p?.known.length ?? 0} of ${t.items.length} answered correctly so far`
                      )}
                    </p>
                  </div>
                  <Button onClick={() => start(t)} aria-label={`Start a round: ${t.name}`}>
                    Start a round
                  </Button>
                </li>
              );
            })}
          </ul>
          <Button variant="quiet" className="mt-6" onClick={() => setConfirming(true)}>
            Reset learning progress
          </Button>
        </>
      )}
      {confirming && (
        <Modal open title="Reset learning progress?" onClose={() => setConfirming(false)}>
          <p>This forgets which questions you have answered and what you have learned. Your Grimoire is not touched.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button variant="danger" onClick={() => void reset()}>
              Reset progress
            </Button>
            <Button variant="quiet" onClick={() => setConfirming(false)}>
              Keep it
            </Button>
          </div>
        </Modal>
      )}
    </RoomShell>
  );
}
