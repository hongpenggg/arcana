import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { interpret, InterpretError } from '../core/interpretClient.js';
import type { ChatTurn, InterpretationStyle, OracleResult, Reflection } from '../core/types.js';
import { addEntry, getDailyEntry, updateEntry } from '../storage/entries.js';
import { toStorageError } from '../storage/errors.js';
import { getPreferences, setPreferences } from '../storage/preferences.js';
import { Button } from './Button.js';
import { Spinner } from './Loading.js';
import { Markdown } from './Markdown.js';
import { SegmentedControl } from './SegmentedControl.js';

export interface ReadingAftermathProps {
  result: OracleResult;
  seed: string;
  question: string;
  method: string;
  dailyDate?: string;
  /** Text the person has already written, saved as the entry's notes. */
  notes?: string;
}

const STYLE_OPTIONS: { value: InterpretationStyle; label: string; note: string }[] = [
  { value: 'concise', label: 'Concise', note: 'A short answer with the main thread.' },
  { value: 'detailed', label: 'Detailed', note: 'Each symbol in turn, then how they connect.' },
  { value: 'reflective', label: 'Reflective', note: 'Questions to think with rather than conclusions.' },
  { value: 'practical', label: 'Practical', note: 'What you might actually do next.' },
  { value: 'traditional', label: 'Traditional', note: 'Stays close to how the tradition reads its symbols.' },
];

function suggestionsFor(result: OracleResult): string[] {
  const common = ['What is the main tension here?', 'What could I try if I took a different approach?'];
  switch (result.systemId) {
    case 'tarot':
      return [
        result.cards.length > 1 ? 'How do these cards affect one another?' : 'What does the picture on this card show?',
        ...common,
      ];
    case 'lenormand':
      return ['What do the neighbouring cards say together?', ...common];
    case 'iching':
      return ['What do the changing lines ask of me?', ...common];
    case 'geomancy':
      return ['How does the Judge answer the two Witnesses?', ...common];
    case 'runes':
      return ['Which part of this is the modern reading?', ...common];
    default:
      return ['What does the imagery in the poem or slip mean?', ...common];
  }
}

type Failure = { message: string; retryable: boolean; retryAfter?: number };

const failureOf = (error: unknown): Failure =>
  error instanceof InterpretError
    ? { message: error.message, retryable: error.retryable, retryAfter: error.retryAfter }
    : { message: 'The interpretation could not be fetched.', retryable: true };

function InterpretFailure({ failure, onRetry }: { failure: Failure; onRetry: () => void }) {
  return (
    <div role="alert" className="rounded-md border border-muted p-4">
      <p className="font-bold">{failure.message}</p>
      {failure.retryAfter !== undefined && <p>You can try again in about {failure.retryAfter} seconds.</p>}
      <p className="mt-1 text-sm">The traditional meanings above are the complete reading.</p>
      {failure.retryable && (
        <Button variant="quiet" className="mt-3" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

const Waiting = ({ label, onCancel }: { label: string; onCancel: () => void }) => (
  <div className="flex flex-wrap items-center gap-3">
    <p role="status" className="flex items-center gap-3">
      <Spinner />
      <span>{label} This can take up to a minute.</span>
    </p>
    <Button variant="quiet" onClick={onCancel}>
      Cancel
    </Button>
  </div>
);

const REFLECTION_PROMPTS = [
  ['stoodOut', 'What stood out to you?'],
  ['feeling', 'How did this reading make you feel?'],
  ['action', 'What will you do, if anything?'],
] as const;

function Aftermath({ result, seed, question, method, dailyDate, notes }: ReadingAftermathProps) {
  const id = useId();
  const [style, setStyle] = useState<InterpretationStyle>(() => getPreferences().style);
  const [interpretation, setInterpretation] = useState<{ text: string; style: InterpretationStyle }>();
  const [loading, setLoading] = useState(false);
  const [failure, setFailure] = useState<Failure>();

  const [history, setHistory] = useState<ChatTurn[]>([]);
  const [draft, setDraft] = useState('');
  const [pending, setPending] = useState<string>();
  const [asking, setAsking] = useState(false);
  const [askFailure, setAskFailure] = useState<Failure>();

  const [entryId, setEntryId] = useState<string>();
  const [keepConversation, setKeepConversation] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string>();
  const [reflection, setReflection] = useState<Reflection>({});
  const [reflectionSaved, setReflectionSaved] = useState(false);

  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);

  // A daily draw that is already saved must not be saved twice.
  useEffect(() => {
    if (!dailyDate) return;
    let live = true;
    getDailyEntry(dailyDate, result.systemId)
      .then((entry) => {
        if (!live || !entry || entry.seed !== seed) return;
        setEntryId(entry.id);
        setReflection(entry.reflection);
        if (entry.interpretation) setInterpretation({ text: entry.interpretation, style: entry.style ?? 'detailed' });
        if (entry.conversation?.length) {
          setHistory(entry.conversation);
          setKeepConversation(true);
        }
      })
      .catch(() => {
        // Saving will report the storage problem if the user tries it.
      });
    return () => {
      live = false;
    };
  }, [dailyDate, result.systemId, seed]);

  const asked = question.trim() || undefined;

  // Once saved, the entry follows later interpretation and conversation changes.
  const sync = async (patch: Parameters<typeof updateEntry>[1]) => {
    if (!entryId) return;
    try {
      await updateEntry(entryId, patch);
      setSaveError(undefined);
    } catch (error) {
      setSaveError(toStorageError(error).message);
    }
  };
  const syncRef = useRef(sync);
  syncRef.current = sync;

  useEffect(() => {
    if (!entryId || !interpretation) return;
    void syncRef.current({ interpretation: interpretation.text, style: interpretation.style });
  }, [entryId, interpretation]);

  useEffect(() => {
    if (!entryId) return;
    void syncRef.current({ conversation: keepConversation && history.length > 0 ? history : undefined });
  }, [entryId, history, keepConversation]);

  const start = () => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    return controller;
  };

  const read = async () => {
    const controller = start();
    const chosen = style;
    setLoading(true);
    setFailure(undefined);
    try {
      const text = await interpret(
        { kind: 'reading', result, question: asked, style: chosen },
        { signal: controller.signal },
      );
      if (controller.signal.aborted) return;
      setInterpretation({ text, style: chosen });
      // A new interpretation starts a new conversation.
      setHistory([]);
      setPending(undefined);
      setAskFailure(undefined);
    } catch (error) {
      if (!controller.signal.aborted) setFailure(failureOf(error));
    } finally {
      if (request.current === controller) setLoading(false);
    }
  };

  const ask = async (message: string) => {
    if (!interpretation || asking || !message.trim()) return;
    const controller = start();
    setPending(message.trim());
    setDraft('');
    setAsking(true);
    setAskFailure(undefined);
    try {
      const text = await interpret(
        {
          kind: 'followup',
          result,
          question: asked,
          interpretation: interpretation.text,
          history,
          message: message.trim(),
        },
        { signal: controller.signal },
      );
      if (controller.signal.aborted) return;
      setHistory((h) => [...h, { role: 'user', content: message.trim() }, { role: 'assistant', content: text }]);
      setPending(undefined);
    } catch (error) {
      if (!controller.signal.aborted) setAskFailure(failureOf(error));
    } finally {
      if (request.current === controller) setAsking(false);
    }
  };

  const cancel = () => {
    request.current?.abort();
    setLoading(false);
    setAsking(false);
    if (pending) setDraft(pending);
    setPending(undefined);
  };

  const save = async () => {
    setSaving(true);
    setSaveError(undefined);
    try {
      const entry = await addEntry({
        kind: 'reading',
        systemId: result.systemId,
        method,
        result,
        seed,
        question: asked,
        interpretation: interpretation?.text,
        style: interpretation?.style,
        conversation: keepConversation && history.length > 0 ? history : undefined,
        dailyDate,
        reflection,
        notes: notes?.trim() || undefined,
      });
      setEntryId(entry.id);
      setReflectionSaved(Object.values(reflection).some(Boolean));
    } catch (error) {
      setSaveError(toStorageError(error).message);
    } finally {
      setSaving(false);
    }
  };

  const saveReflection = async () => {
    if (!entryId) return;
    try {
      await updateEntry(entryId, { reflection });
      setReflectionSaved(true);
      setSaveError(undefined);
    } catch (error) {
      setSaveError(toStorageError(error).message);
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    void ask(draft);
  };

  return (
    <div className="panel mt-10 w-full max-w-3xl divide-y divide-rule text-left">
      <section aria-labelledby={`${id}-interpret`} className="p-4 sm:p-6">
        <h2 id={`${id}-interpret`} className="text-2xl">
          Interpretation
        </h2>
        <p className="mt-1 text-sm text-muted">
          Optional, written by an AI. Your question and the symbols drawn are sent to an AI service; nothing from your
          Grimoire is.
        </p>
        <div className="mt-4">
          <SegmentedControl
            label="Style"
            options={STYLE_OPTIONS}
            value={style}
            onChange={(value) => {
              setStyle(value);
              setPreferences({ style: value });
            }}
          />
          <p className="mt-1 text-sm text-muted">{STYLE_OPTIONS.find((o) => o.value === style)?.note}</p>
        </div>
        <div className="mt-4 space-y-4">
          {loading ? (
            <Waiting label="Writing your interpretation." onCancel={cancel} />
          ) : (
            (!interpretation || interpretation.style !== style) &&
            !failure && (
              <Button onClick={() => void read()} disabled={asking}>
                {interpretation ? 'Interpret again in this style' : 'Interpret this reading'}
              </Button>
            )
          )}
          {failure && !loading && <InterpretFailure failure={failure} onRetry={() => void read()} />}
          {interpretation && <Markdown>{interpretation.text}</Markdown>}
        </div>
      </section>

      {interpretation && (
        <section aria-labelledby={`${id}-followup`} className="p-4 sm:p-6">
          <h2 id={`${id}-followup`} className="text-xl">
            Ask about this reading
          </h2>
          {history.length === 0 && !pending && (
            <p className="mt-1 text-sm text-muted">No questions yet. Write one, or start with a suggestion.</p>
          )}
          <ol className="mt-3 space-y-4" aria-live="polite">
            {[...history, ...(pending ? [{ role: 'user' as const, content: pending }] : [])].map((turn, i) => (
              <li key={i} className={turn.role === 'user' ? 'ml-6 rounded-md border border-rule p-3' : ''}>
                <span className="sr-only">{turn.role === 'user' ? 'You asked: ' : 'Answer: '}</span>
                {turn.role === 'user' ? <p className="whitespace-pre-wrap font-bold">{turn.content}</p> : <Markdown>{turn.content}</Markdown>}
              </li>
            ))}
          </ol>
          <div className="mt-4 space-y-3">
            {asking && <Waiting label="Answering." onCancel={cancel} />}
            {askFailure && !asking && <InterpretFailure failure={askFailure} onRetry={() => void ask(pending ?? '')} />}
            <ul className="flex flex-wrap gap-2" aria-label="Suggested questions">
              {suggestionsFor(result)
                .filter((s) => !history.some((t) => t.content === s))
                .map((s) => (
                  <li key={s}>
                    <button
                      type="button"
                      disabled={asking || loading}
                      onClick={() => void ask(s)}
                      className="min-h-touch rounded-md border border-rule px-3 py-2 text-left text-sm hover:border-muted disabled:opacity-60"
                    >
                      {s}
                    </button>
                  </li>
                ))}
            </ul>
            <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row sm:items-end">
              <div className="flex-1">
                <label htmlFor={`${id}-message`} className="block text-sm font-bold">
                  Your follow-up question
                </label>
                <input
                  id={`${id}-message`}
                  className="field mt-1"
                  maxLength={500}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                />
              </div>
              <Button type="submit" disabled={asking || loading || !draft.trim()}>
                Ask
              </Button>
            </form>
          </div>
        </section>
      )}

      <section aria-labelledby={`${id}-save`} className="p-4 sm:p-6">
        <h2 id={`${id}-save`} className="text-xl">
          Keep this reading
        </h2>
        <p className="mt-1 text-sm text-muted">The Grimoire is stored only in this browser.</p>
        {history.length > 0 && (
          <label className="mt-2 flex min-h-touch items-center gap-3">
            <input
              type="checkbox"
              className="h-5 w-5 accent-[color:var(--accent)]"
              checked={keepConversation}
              onChange={(e) => setKeepConversation(e.target.checked)}
            />
            Keep the follow-up conversation too
          </label>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-4">
          <Button onClick={() => void save()} disabled={saving || entryId !== undefined}>
            {entryId ? 'Saved to Grimoire' : 'Save to Grimoire'}
          </Button>
          {entryId && (
            <Link to={`/grimoire/${entryId}`} className="text-link inline-flex min-h-touch items-center">
              Open this entry
            </Link>
          )}
        </div>
        <p role="status" className="sr-only">
          {entryId ? 'Saved to Grimoire' : ''}
        </p>
        {saveError && (
          <p role="alert" className="mt-3 rounded-md border border-muted p-3 font-bold">
            {saveError}
          </p>
        )}
      </section>

      <section aria-labelledby={`${id}-reflect`} className="p-4 sm:p-6">
        <h2 id={`${id}-reflect`} className="text-xl">
          Reflect
        </h2>
        <p className="mt-1 max-w-reading text-sm text-muted">
          All optional. It is fine to say a reading did not fit. You can return later to note what happened.
        </p>
        {REFLECTION_PROMPTS.map(([key, label]) => (
          <div key={key} className="mt-3">
            <label htmlFor={`${id}-${key}`} className="block text-sm font-bold">
              {label}
            </label>
            <textarea
              id={`${id}-${key}`}
              rows={2}
              maxLength={2000}
              className="field mt-1"
              value={reflection[key] ?? ''}
              onChange={(e) => {
                setReflection((r) => ({ ...r, [key]: e.target.value }));
                setReflectionSaved(false);
              }}
            />
          </div>
        ))}
        {entryId ? (
          <Button variant="quiet" className="mt-3" onClick={() => void saveReflection()} disabled={reflectionSaved}>
            {reflectionSaved ? 'Reflection saved' : 'Save reflection'}
          </Button>
        ) : (
          <p className="mt-2 text-sm text-muted">These are saved along with the reading when you save it.</p>
        )}
      </section>
    </div>
  );
}

/** Everything that follows a fully revealed reading. State resets for each new draw. */
export function ReadingAftermath(props: ReadingAftermathProps) {
  return <Aftermath key={`${props.result.systemId}:${props.seed}`} {...props} />;
}
