import { useEffect, useId, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import type { GrimoireEntry, Reflection } from '../../core/types.js';
import { deleteEntry, getEntry, localDate, updateEntry } from '../../storage/entries.js';
import { toStorageError } from '../../storage/errors.js';
import { getPreferences } from '../../storage/preferences.js';
import { EXPORT_VERSION, type ExportFile } from '../../storage/transfer.js';
import { Button, buttonClass } from '../../ui/Button.js';
import { Loading } from '../../ui/Loading.js';
import { Markdown } from '../../ui/Markdown.js';
import { Modal } from '../../ui/Modal.js';
import { RoomShell } from '../../ui/RoomShell.js';
import { SegmentedControl } from '../../ui/SegmentedControl.js';
import { dateAndTime, download, FIT_LABELS, REFLECTION_FIELDS, systemName, titleOf, toMarkdown } from './format.js';
import './print.css';
import { ResultBlock } from './ResultBlock.js';
import { SaveStatus } from './SaveStatus.js';
import { summariseEntries } from './summaries.js';
import { useAutosave } from './useAutosave.js';

type Loaded = { id: string; entry?: GrimoireEntry; error?: string };

export default function EntryPage() {
  const { entryId = '' } = useParams();
  const [loaded, setLoaded] = useState<Loaded>();

  useEffect(() => {
    let live = true;
    getEntry(entryId).then(
      (entry) => live && setLoaded({ id: entryId, entry }),
      (e: unknown) => live && setLoaded({ id: entryId, error: toStorageError(e).message }),
    );
    return () => {
      live = false;
    };
  }, [entryId]);

  const current = loaded?.id === entryId ? loaded : undefined;
  if (current?.entry) return <Entry key={current.entry.id} initial={current.entry} />;
  return (
    <RoomShell room="sanctuary" title="Grimoire entry">
      {!current && <Loading label="Finding the entry" />}
      {current?.error && (
        <p role="alert" className="panel max-w-reading p-4 font-bold">
          {current.error}
        </p>
      )}
      {current && !current.error && <p>There is no entry here. It may have been deleted, or saved in another browser.</p>}
      <Link to="/grimoire" className="text-link mt-4 inline-flex min-h-touch items-center">
        Back to My Grimoire
      </Link>
    </RoomShell>
  );
}

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section aria-label={title} className="mt-10">
    <h2 className="text-2xl">{title}</h2>
    <div className="mt-3">{children}</div>
  </section>
);

function Entry({ initial }: { initial: GrimoireEntry }) {
  const id = useId();
  const navigate = useNavigate();
  const [entry, setEntry] = useState(initial);
  const [notes, setNotes] = useState(initial.notes);
  const [reflection, setReflection] = useState<Reflection>(initial.reflection);
  const [tag, setTag] = useState('');
  const [problem, setProblem] = useState<string>();
  const [deleting, setDeleting] = useState(false);
  const [askedOutcome, setAskedOutcome] = useState(Boolean(initial.reflection.outcome));

  const notesSave = useAutosave((value: string) => updateEntry(initial.id, { notes: value }).then(setEntry));
  const reflectionSave = useAutosave((value: Reflection) =>
    updateEntry(initial.id, { reflection: value }).then(setEntry),
  );

  const reflect = (patch: Partial<Reflection>) => {
    const next = { ...reflection, ...patch };
    setReflection(next);
    reflectionSave.change(next);
  };

  const saveTags = async (tags: string[]) => {
    try {
      setEntry(await updateEntry(initial.id, { tags }));
      setProblem(undefined);
      return true;
    } catch (e) {
      setProblem(toStorageError(e).message);
      return false;
    }
  };

  const addTag = async (e: FormEvent) => {
    e.preventDefault();
    const value = tag.trim();
    if (!value) return;
    if (entry.tags.includes(value) || (await saveTags([...entry.tags, value]))) setTag('');
  };

  const current = (): GrimoireEntry => ({ ...entry, notes, reflection });
  const stem = `arcana-entry-${localDate(new Date(entry.createdAt))}`;

  const exportJson = () => {
    const file: ExportFile = {
      app: 'arcana-mystica',
      version: EXPORT_VERSION,
      exportedAt: new Date().toISOString(),
      entries: [current()],
      spreads: [],
      progress: [],
      preferences: getPreferences(),
    };
    download(`${stem}.json`, JSON.stringify(file, null, 2), 'application/json');
  };

  const exportMarkdown = async () => {
    const one = current();
    download(`${stem}.md`, toMarkdown([one], await summariseEntries([one])), 'text/markdown');
  };

  const remove = async () => {
    try {
      await deleteEntry(initial.id);
      void navigate('/grimoire');
    } catch (e) {
      setDeleting(false);
      setProblem(toStorageError(e).message);
    }
  };

  const days = Math.floor((Date.now() - Date.parse(entry.createdAt)) / 86_400_000);
  const conversation = entry.kind === 'reading' ? (entry.conversation ?? []) : [];

  return (
    <RoomShell room="sanctuary" title={titleOf(entry)} lede={dateAndTime(entry.createdAt)}>
      <Link to="/grimoire" className="text-link no-print inline-flex min-h-touch items-center">
        Back to My Grimoire
      </Link>
      <div className="max-w-3xl">
        {entry.question && (
          <Section title="Question">
            <p className="max-w-reading whitespace-pre-wrap text-lg [overflow-wrap:anywhere]">{entry.question}</p>
          </Section>
        )}

        {entry.kind === 'reading' ? (
          <>
            <Section title="What fell">
              <ResultBlock result={entry.result} />
            </Section>
            {entry.interpretation && (
              <Section title="Interpretation">
                <p className="mb-2 text-sm text-on-ground-muted">Written by an AI when you asked for it.</p>
                <Markdown>{entry.interpretation}</Markdown>
              </Section>
            )}
          </>
        ) : (
          <>
            {entry.readings.map((r) => (
              <Section key={r.systemId} title={systemName(r.systemId)}>
                <ResultBlock result={r.result} compact />
                {r.interpretation && (
                  <div className="mt-4">
                    <Markdown>{r.interpretation}</Markdown>
                  </div>
                )}
              </Section>
            ))}
            {entry.synthesis && (
              <Section title="Taken together">
                <Markdown>{entry.synthesis}</Markdown>
              </Section>
            )}
          </>
        )}

        {conversation.length > 0 && (
          <Section title="Conversation">
            <ol className="space-y-4">
              {conversation.map((turn, i) => (
                <li key={i} className={turn.role === 'user' ? 'border-l-4 border-rule pl-3' : ''}>
                  <span className="sr-only">{turn.role === 'user' ? 'You asked: ' : 'Answer: '}</span>
                  {turn.role === 'user' ? (
                    <p className="whitespace-pre-wrap font-bold">{turn.content}</p>
                  ) : (
                    <Markdown>{turn.content}</Markdown>
                  )}
                </li>
              ))}
            </ol>
          </Section>
        )}

        <Section title="Notes">
          <label htmlFor={`${id}-notes`} className="sr-only">
            Your notes
          </label>
          <textarea
            id={`${id}-notes`}
            className="field"
            rows={5}
            maxLength={50_000}
            value={notes}
            placeholder="Anything you want to remember"
            onChange={(e) => {
              setNotes(e.target.value);
              notesSave.change(e.target.value);
            }}
            onBlur={notesSave.flush}
          />
          <SaveStatus state={notesSave.state} onRetry={notesSave.flush} />
        </Section>

        <Section title="Tags">
          {entry.tags.length > 0 && (
            <ul className="mb-3 flex flex-wrap gap-2">
              {entry.tags.map((t) => (
                <li key={t} className="panel flex items-center gap-1 pl-3 [overflow-wrap:anywhere]">
                  {t}
                  <button
                    type="button"
                    className="min-h-touch min-w-touch"
                    aria-label={`Remove tag ${t}`}
                    onClick={() => void saveTags(entry.tags.filter((x) => x !== t))}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}
          <form onSubmit={(e) => void addTag(e)} className="no-print flex max-w-md items-end gap-2">
            <label className="flex-1 text-sm font-bold">
              New tag
              <input className="field mt-1" maxLength={60} value={tag} onChange={(e) => setTag(e.target.value)} />
            </label>
            <Button type="submit" variant="quiet" disabled={!tag.trim() || entry.tags.length >= 50}>
              Add tag
            </Button>
          </form>
        </Section>

        <Section title="Looking back">
          <p className="max-w-reading text-sm text-on-ground-muted">
            All optional. It is fine to say a reading did not fit.
          </p>
          {REFLECTION_FIELDS.filter(([key]) => key !== 'outcome' || askedOutcome).map(([key, label]) => (
            <label key={key} className="mt-4 block font-bold">
              {label}
              <textarea
                className="field mt-1 font-normal"
                rows={3}
                maxLength={10_000}
                value={reflection[key] ?? ''}
                onChange={(e) => reflect({ [key]: e.target.value })}
                onBlur={reflectionSave.flush}
              />
            </label>
          ))}
          {!askedOutcome && (
            <div className="no-print mt-4">
              <p className="max-w-reading">
                {days < 1
                  ? 'Come back when something has happened, and note how it went.'
                  : `It has been ${days} ${days === 1 ? 'day' : 'days'}. Has anything happened since?`}
              </p>
              <Button variant="quiet" className="mt-2" onClick={() => setAskedOutcome(true)}>
                Note what happened afterwards
              </Button>
            </div>
          )}
          <div className="mt-5">
            <SegmentedControl
              label="Looking honestly, did this reading fit?"
              options={(Object.keys(FIT_LABELS) as (keyof typeof FIT_LABELS)[]).map((v) => ({ value: v, label: FIT_LABELS[v] }))}
              value={reflection.fit as keyof typeof FIT_LABELS}
              onChange={(fit) => reflect({ fit })}
            />
            {reflection.fit && (
              <Button variant="quiet" className="no-print mt-2" onClick={() => reflect({ fit: undefined })}>
                Withdraw answer
              </Button>
            )}
          </div>
          <SaveStatus state={reflectionSave.state} onRetry={reflectionSave.flush} />
        </Section>

        {problem && (
          <p role="alert" className="panel mt-6 p-3 font-bold">
            {problem}
          </p>
        )}

        <div className="no-print mt-12 flex flex-wrap gap-3 border-t border-rule pt-6">
          <Button variant="quiet" onClick={exportJson}>
            Export this entry (JSON)
          </Button>
          <Button variant="quiet" onClick={() => void exportMarkdown()}>
            Export as Markdown
          </Button>
          <button type="button" className={buttonClass('quiet')} onClick={() => window.print()}>
            Print
          </button>
          <Button variant="danger" onClick={() => setDeleting(true)}>
            Delete entry
          </Button>
        </div>
      </div>
      <Modal open={deleting} onClose={() => setDeleting(false)} title="Delete this entry?">
        <p>The reading, its notes and reflections will be removed from this browser. This cannot be undone.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button variant="quiet" onClick={() => setDeleting(false)}>
            Keep it
          </Button>
          <Button variant="danger" onClick={() => void remove()}>
            Delete for good
          </Button>
        </div>
      </Modal>
    </RoomShell>
  );
}
