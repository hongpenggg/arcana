import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { getDefinition } from '../../core/definitions.js';
import { interpret, InterpretError } from '../../core/interpretClient.js';
import { LIMITS } from '../../core/limits.js';
import type { CrossroadsSession, InterpretRequest, SystemId } from '../../core/types.js';
import { addEntry, updateEntry, type EntryPatch } from '../../storage/entries.js';
import { toStorageError } from '../../storage/errors.js';
import { getPreferences } from '../../storage/preferences.js';
import { Button } from '../../ui/Button.js';
import { Spinner } from '../../ui/Loading.js';
import { Markdown } from '../../ui/Markdown.js';
import { RoomShell } from '../../ui/RoomShell.js';
import { CAST_LABELS } from './copy.js';
import { Differences } from './Differences.js';
import { Room } from './Room.js';
import { castFor, savedReadings, synthesisRequest, type Cast } from './session.js';
import { SystemPicker } from './SystemPicker.js';

interface Answer {
  loading?: boolean;
  text?: string;
  error?: { message: string; retryable: boolean };
}

const errorOf = (error: unknown) =>
  error instanceof InterpretError
    ? { message: error.message, retryable: error.retryable }
    : { message: 'The interpretation could not be fetched.', retryable: true };

function AnswerBlock({ answer, waiting, onRetry }: { answer: Answer; waiting: string; onRetry: () => void }) {
  return (
    <>
      {answer.loading && (
        <p role="status" className="flex items-center gap-3">
          <Spinner />
          <span>{waiting} This can take up to a minute.</span>
        </p>
      )}
      {answer.error && !answer.loading && (
        <div role="alert" className="rounded-md border border-muted p-4">
          <p className="font-bold">{answer.error.message}</p>
          {answer.error.retryable && (
            <Button variant="quiet" className="mt-3" onClick={onRetry}>
              Try again
            </Button>
          )}
        </div>
      )}
      {answer.text && <Markdown>{answer.text}</Markdown>}
    </>
  );
}

function Session({ onRestart }: { onRestart: () => void }) {
  const [question, setQuestion] = useState('');
  const [chosen, setChosen] = useState<SystemId[]>([]);
  const [started, setStarted] = useState(false);
  const [casts, setCasts] = useState<Cast[]>([]);
  const [casting, setCasting] = useState(false);
  const [castError, setCastError] = useState<string>();
  const [answers, setAnswers] = useState<Partial<Record<SystemId, Answer>>>({});
  const [synthesis, setSynthesis] = useState<Answer>({});
  const [entryId, setEntryId] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string>();
  const abort = useRef(new AbortController());

  useEffect(() => {
    // Fresh on each mount, so an effect replayed in development does not leave it aborted.
    abort.current = new AbortController();
    const controller = abort.current;
    return () => controller.abort();
  }, []);

  const asked = question.trim();
  const ready = asked.length > 0 && chosen.length >= LIMITS.crossroadsMinReadings;
  const complete = started && casts.length === chosen.length;
  const next = started ? chosen[casts.length] : undefined;

  const texts: Partial<Record<SystemId, string>> = {};
  for (const id of chosen) {
    const text = answers[id]?.text;
    if (text) texts[id] = text;
  }
  const reading = chosen.some((id) => answers[id]?.loading);
  const interpretationKey = chosen.map((id) => texts[id] ?? '').join('\u0000');

  // Once saved, the entry follows interpretations and the comparison as they arrive.
  useEffect(() => {
    if (!entryId) return;
    const patch: EntryPatch & Pick<CrossroadsSession, 'readings'> = {
      readings: savedReadings(casts, texts),
      synthesis: synthesis.text,
    };
    updateEntry(entryId, patch).then(
      () => setSaveError(undefined),
      (e: unknown) => setSaveError(toStorageError(e).message),
    );
    // texts is rebuilt each render; interpretationKey stands for its contents.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entryId, casts, interpretationKey, synthesis.text]);

  const begin = (e: FormEvent) => {
    e.preventDefault();
    if (ready) setStarted(true);
  };

  const cast = async (systemId: SystemId) => {
    setCasting(true);
    setCastError(undefined);
    try {
      const made = await castFor(systemId);
      setCasts((all) => [...all, made]);
      document.getElementById(`room-${systemId}`)?.focus();
    } catch {
      setCastError(`The ${getDefinition(systemId).name} reading could not be made. Try again.`);
    } finally {
      setCasting(false);
    }
  };

  const send = async (request: InterpretRequest, set: (answer: Answer) => void, previous?: string) => {
    const { signal } = abort.current;
    set({ loading: true, text: previous });
    try {
      const text = await interpret(request, { signal });
      if (!signal.aborted) set({ text });
    } catch (error) {
      if (!signal.aborted) set({ error: errorOf(error), text: previous });
    }
  };

  // Each request holds one result and the question: no system hears about the others.
  const readOne = (c: Cast) =>
    send(
      { kind: 'reading', result: c.result, question: asked, style: getPreferences().style },
      (answer) => setAnswers((all) => ({ ...all, [c.systemId]: answer })),
    );

  const readAll = () => casts.filter((c) => !answers[c.systemId]?.text && !answers[c.systemId]?.loading).forEach((c) => void readOne(c));

  const compare = () => void send(synthesisRequest(asked, casts, texts), setSynthesis, synthesis.text);

  const save = async () => {
    setSaving(true);
    setSaveError(undefined);
    try {
      const entry = await addEntry({
        kind: 'crossroads',
        question: asked,
        readings: savedReadings(casts, texts),
        synthesis: synthesis.text,
      });
      setEntryId(entry.id);
    } catch (e) {
      setSaveError(toStorageError(e).message);
    } finally {
      setSaving(false);
    }
  };

  const unread = casts.filter((c) => !texts[c.systemId]);

  if (!started) {
    return (
      <form onSubmit={begin} className="max-w-3xl space-y-8">
        <div className="max-w-reading">
          <label htmlFor="crossroads-question" className="block font-bold">
            Your question
          </label>
          <p id="crossroads-question-hint" className="text-sm text-on-ground-muted">
            Required. Each system is asked the same words. An open question works better than a yes or no one.
          </p>
          <textarea
            id="crossroads-question"
            className="field mt-2"
            rows={3}
            required
            maxLength={LIMITS.question}
            aria-describedby="crossroads-question-hint"
            placeholder="What should I consider before accepting a new opportunity?"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          />
          <p className="text-right text-[0.8125rem] text-on-ground-muted">
            {question.length} of {LIMITS.question} characters
          </p>
        </div>
        <SystemPicker chosen={chosen} onChange={setChosen} />
        <div>
          <Button type="submit" disabled={!ready}>
            Begin the readings
          </Button>
          {!ready && (
            <p className="mt-2 text-sm text-on-ground-muted">Write a question and choose at least two systems to begin.</p>
          )}
        </div>
      </form>
    );
  }

  return (
    <div className="max-w-4xl">
      <div className="max-w-reading">
        <h2 className="sr-only">Your question</h2>
        <p className="whitespace-pre-wrap text-xl [overflow-wrap:anywhere]">{asked}</p>
        <Button variant="quiet" className="mt-3" onClick={onRestart}>
          Start again
        </Button>
      </div>

      <div className="mt-8 space-y-6">
        {chosen.map((id) => {
          const made = casts.find((c) => c.systemId === id);
          const answer = answers[id];
          return (
            <Room key={id} systemId={id} cast={made}>
              {!made && (
                <div className="mt-3">
                  {id === next ? (
                    <Button onClick={() => void cast(id)} disabled={casting}>
                      {CAST_LABELS[id]}
                    </Button>
                  ) : (
                    <p className="text-on-ground-muted">Waiting its turn.</p>
                  )}
                  {id === next && castError && (
                    <p role="alert" className="mt-2 font-bold">
                      {castError}
                    </p>
                  )}
                </div>
              )}
              {made && answer && (
                <div className="panel mt-4 space-y-3 p-4">
                  <h3 className="text-xl">Interpretation of the {getDefinition(id).name} reading</h3>
                  <AnswerBlock answer={answer} waiting="Writing this interpretation." onRetry={() => void readOne(made)} />
                </div>
              )}
            </Room>
          );
        })}
      </div>

      {complete && (
        <>
          <section aria-labelledby="interpretations" className="panel mt-10 p-4 sm:p-6">
            <h2 id="interpretations" className="text-2xl">
              Interpretations
            </h2>
            <p className="mt-2 max-w-reading text-sm text-muted">
              Optional, written by an AI. Each system is interpreted separately, without seeing the others, and appears
              under its own reading. Your question and what was drawn are sent to an AI service; nothing from your Grimoire
              is. The traditional meanings above are complete without this.
            </p>
            <Button className="mt-3" onClick={readAll} disabled={reading || unread.length === 0}>
              {unread.length === 0 ? 'Each reading is interpreted' : 'Interpret each reading'}
            </Button>
          </section>

          <Differences systems={chosen} />

          <section aria-labelledby="synthesis" className="panel mt-10 space-y-3 p-4 sm:p-6">
            <h2 id="synthesis" className="text-2xl">
              Taken together
            </h2>
            <p className="max-w-reading text-sm text-muted">
              An AI comparison of what each reading raises, where they differ and what to ask yourself. Agreement between
              them does not show that anything is true or will happen.
              {unread.length > 0 && !reading && ' Readings without an interpretation are compared from what was drawn.'}
            </p>
            <AnswerBlock answer={synthesis} waiting="Comparing the readings." onRetry={compare} />
            {!synthesis.loading && !synthesis.error && (
              <Button onClick={compare} disabled={reading}>
                {synthesis.text ? 'Compare them again' : 'Compare the readings'}
              </Button>
            )}
          </section>

          <section aria-labelledby="keep" className="panel mt-6 p-4 sm:p-6">
            <h2 id="keep" className="text-xl">
              Keep this session
            </h2>
            <p className="mt-1 max-w-reading text-sm text-muted">
              The Grimoire is stored only in this browser. The saved entry has space for reflection: what stood out, how it
              felt, what you will do, and later what happened.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-4">
              <Button onClick={() => void save()} disabled={saving || entryId !== undefined}>
                {entryId ? 'Saved to Grimoire' : 'Save to Grimoire'}
              </Button>
              {entryId && (
                <Link to={`/grimoire/${entryId}`} className="text-link inline-flex min-h-touch items-center">
                  Open the entry and reflect
                </Link>
              )}
            </div>
            <p role="status" className="sr-only">
              {entryId ? 'Saved to Grimoire' : ''}
            </p>
            {saveError && (
              <p role="alert" className="mt-3 font-bold">
                {saveError}
              </p>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default function CrossroadsPage() {
  const [session, setSession] = useState(0);
  return (
    <RoomShell
      room="sanctuary"
      title="Crossroads"
      lede="Put one question to two or three traditions and see how differently each one takes it up."
    >
      <Session key={session} onRestart={() => setSession((n) => n + 1)} />
    </RoomShell>
  );
}
