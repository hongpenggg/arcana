import { useEffect, useId, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { LIMITS } from '../../core/limits.js';
import { toStorageError } from '../../storage/errors.js';
import { getSpread, saveSpread } from '../../storage/spreads.js';
import { Button } from '../../ui/Button.js';
import { Loading } from '../../ui/Loading.js';
import { RoomShell } from '../../ui/RoomShell.js';
import { Cloth } from './Cloth.js';
import {
  check,
  clamp,
  fitsLenormand,
  fitsTarot,
  MAX_CARDS,
  MAX_COL,
  MAX_ROW,
  newPosition,
  toDraft,
  toSpread,
  type Draft,
  type DraftPosition,
} from './model.js';

type Loaded = { id: string; draft?: Draft; problem?: string };

export default function SpreadEditorPage() {
  const { id = 'new' } = useParams();
  const [loaded, setLoaded] = useState<Loaded>();

  useEffect(() => {
    let live = true;
    if (id === 'new') {
      setLoaded((l) => (l?.id === 'new' ? l : { id, draft: toDraft() }));
      return;
    }
    getSpread(id).then(
      (s) => live && setLoaded({ id, draft: s && toDraft(s), problem: s ? undefined : 'There is no spread here. It may have been deleted.' }),
      (e: unknown) => live && setLoaded({ id, problem: toStorageError(e).message }),
    );
    return () => {
      live = false;
    };
  }, [id]);

  const current = loaded?.id === id ? loaded : undefined;
  return (
    <RoomShell room="tarot" title={id === 'new' ? 'Create a spread' : 'Edit spread'}>
      <Link to="/spreads" className="text-link mb-6 inline-flex min-h-touch items-center">
        Back to saved spreads
      </Link>
      {!current && <Loading label="Opening the spread" />}
      {current?.problem && <p role="alert">{current.problem}</p>}
      {current?.draft && <Editor key={id} id={id === 'new' ? '' : id} initial={current.draft} />}
    </RoomShell>
  );
}

const Problem = ({ id, children }: { id: string; children?: string }) =>
  children ? (
    <p id={id} className="mt-1 text-sm font-bold text-gold">
      {children}
    </p>
  ) : null;

function Editor({ id, initial }: { id: string; initial: Draft }) {
  const uid = useId();
  const navigate = useNavigate();
  const [savedId, setSavedId] = useState(id);
  const [draft, setDraft] = useState(initial);
  const [selected, setSelected] = useState(initial.positions[0]?.key);
  const [tried, setTried] = useState(false);
  // The first save moves to the spread's own address, which mounts a fresh editor.
  const justSaved = (useLocation().state as { saved?: boolean } | null)?.saved;
  const [status, setStatus] = useState<string>(justSaved ? 'Spread saved' : '');
  const [failure, setFailure] = useState<string>();

  const errors = check(draft);
  const count = draft.positions.length;

  const change = (next: Partial<Draft>) => {
    setDraft((d) => ({ ...d, ...next }));
    setStatus('');
  };
  const patch = (key: string, next: Partial<DraftPosition>) => {
    setDraft((d) => ({ ...d, positions: d.positions.map((p) => (p.key === key ? { ...p, ...next } : p)) }));
    setStatus('');
  };

  const add = () => {
    const position = newPosition(draft.positions);
    change({ positions: [...draft.positions, position] });
    setSelected(position.key);
  };
  const remove = (key: string) => change({ positions: draft.positions.filter((p) => p.key !== key) });
  const reorder = (i: number, by: number) => {
    const positions = [...draft.positions];
    [positions[i], positions[i + by]] = [positions[i + by]!, positions[i]!];
    change({ positions });
  };

  /** Saves and returns the id, or undefined with the reason on screen. */
  const save = async (): Promise<string | undefined> => {
    setTried(true);
    setFailure(undefined);
    if (!errors.valid) {
      setStatus('');
      setFailure('Fix the fields marked above, then save again.');
      return undefined;
    }
    try {
      const stored = await saveSpread(toSpread(draft, savedId));
      setSavedId(stored.id);
      setStatus('Spread saved');
      return stored.id;
    } catch (e) {
      setFailure(toStorageError(e).message);
      return undefined;
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const stored = await save();
    if (stored && !id) void navigate(`/spreads/${stored}`, { replace: true, state: { saved: true } });
  };

  const use = async (system: 'tarot' | 'lenormand') => {
    const stored = await save();
    if (stored) void navigate(`/oracles/${system}?spread=${encodeURIComponent(stored)}`);
  };

  const picked = draft.positions.find((p) => p.key === selected);
  const nameError = tried ? errors.name : undefined;

  return (
    <form noValidate onSubmit={(e) => void submit(e)} className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-4">
        <div>
          <label htmlFor={`${uid}-name`} className="block font-bold">
            Name
          </label>
          <input
            id={`${uid}-name`}
            className="field mt-1"
            maxLength={LIMITS.spreadName}
            value={draft.name}
            aria-invalid={Boolean(nameError)}
            aria-describedby={nameError ? `${uid}-name-error` : undefined}
            onChange={(e) => change({ name: e.target.value })}
          />
          <Problem id={`${uid}-name-error`}>{nameError}</Problem>
        </div>
        <label className="block font-bold">
          Description (optional)
          <textarea
            className="field mt-1 font-normal"
            rows={2}
            maxLength={LIMITS.spreadDescription}
            value={draft.description}
            onChange={(e) => change({ description: e.target.value })}
          />
        </label>

        <h2 className="pt-4 text-xl">Positions</h2>
        <ol className="space-y-5">
          {draft.positions.map((p, i) => {
            const own = errors.positions[p.key];
            const nameProblem = tried ? own?.name : undefined;
            return (
              <li key={p.key} className={`border-l-4 pl-3 ${p.key === selected ? 'border-gold' : 'border-rule'}`}>
                <div onFocus={() => setSelected(p.key)}>
                  <label htmlFor={`${uid}-${p.key}`} className="block text-sm font-bold">
                    Position {i + 1} name
                  </label>
                  <input
                    id={`${uid}-${p.key}`}
                    className="field mt-1"
                    maxLength={LIMITS.positionName}
                    value={p.name}
                    aria-invalid={Boolean(nameProblem)}
                    aria-describedby={nameProblem ? `${uid}-${p.key}-error` : undefined}
                    onChange={(e) => patch(p.key, { name: e.target.value })}
                  />
                  <Problem id={`${uid}-${p.key}-error`}>{nameProblem}</Problem>
                  <label className="mt-2 block text-sm font-bold">
                    Position {i + 1} purpose
                    <textarea
                      className="field mt-1 font-normal"
                      rows={2}
                      maxLength={LIMITS.positionDescription}
                      value={p.description}
                      onChange={(e) => patch(p.key, { description: e.target.value })}
                    />
                  </label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Button variant="quiet" disabled={i === 0} aria-label={`Move position ${i + 1} earlier`} onClick={() => reorder(i, -1)}>
                      Earlier
                    </Button>
                    <Button variant="quiet" disabled={i === count - 1} aria-label={`Move position ${i + 1} later`} onClick={() => reorder(i, 1)}>
                      Later
                    </Button>
                    <Button variant="quiet" disabled={count === 1} aria-label={`Remove position ${i + 1}`} onClick={() => remove(p.key)}>
                      Remove
                    </Button>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
        <Button variant="quiet" onClick={add} disabled={count >= MAX_CARDS}>
          Add a position
        </Button>
        <p className="text-sm text-on-ground-muted">
          {count} of {MAX_CARDS} positions
        </p>
      </div>

      <div className="min-w-0 lg:sticky lg:top-4 lg:self-start">
        <h2 className="text-xl">Arrangement</h2>
        <p className="mb-3 text-sm text-on-ground-muted">
          Drag a card, or select it and use the arrow keys or buttons. A Lenormand line ignores the arrangement and reads
          in number order.
        </p>
        <Cloth
          positions={draft.positions}
          selected={selected}
          onSelect={setSelected}
          onMove={(key, col, row) => patch(key, { col, row })}
        />
        {picked && (
          <div role="group" aria-label="Move the selected card" className="mt-3 grid grid-cols-4 gap-2">
            {(
              [
                ['Left', -1, 0],
                ['Up', 0, -1],
                ['Down', 0, 1],
                ['Right', 1, 0],
              ] as const
            ).map(([label, dx, dy]) => (
              <Button
                key={label}
                variant="quiet"
                className="px-1"
                onClick={() =>
                  patch(picked.key, { col: clamp(picked.col + dx, MAX_COL), row: clamp(picked.row + dy, MAX_ROW) })
                }
              >
                {label}
              </Button>
            ))}
          </div>
        )}
        <ul aria-live="polite">
          {draft.positions.map((p) => {
            const place = errors.positions[p.key]?.place;
            return place ? (
              <li key={p.key} className="mt-2 text-sm font-bold text-gold">
                {place}
              </li>
            ) : null;
          })}
        </ul>

        <section aria-label="Preview" className="mt-6 border-t border-rule pt-4 [overflow-wrap:anywhere]">
          <h2 className="text-xl">{draft.name.trim() || 'Untitled spread'}</h2>
          {draft.description.trim() && <p>{draft.description}</p>}
          <ol className="mt-2 list-decimal pl-6">
            {draft.positions.map((p, i) => (
              <li key={p.key}>
                <span className="font-bold">{p.name.trim() || `Position ${i + 1}`}</span>
                {p.description.trim() && <span className="text-on-ground-muted">. {p.description}</span>}
              </li>
            ))}
          </ol>
          <p className="mt-3 text-sm text-on-ground-muted">
            {fitsLenormand(count)
              ? 'Works with tarot and as a Lenormand line.'
              : 'Works with tarot. A Lenormand line needs at least two positions.'}
          </p>
        </section>

        <div className="mt-5 flex flex-wrap gap-3">
          <Button type="submit">Save spread</Button>
          {fitsTarot(count) && (
            <Button variant="quiet" onClick={() => void use('tarot')}>
              Use with tarot
            </Button>
          )}
          {fitsLenormand(count) && (
            <Button variant="quiet" onClick={() => void use('lenormand')}>
              Use with Lenormand
            </Button>
          )}
        </div>
        <p role="status" className="mt-2 font-bold">
          {status}
        </p>
        {failure && (
          <p role="alert" className="panel p-3 font-bold">
            {failure}
          </p>
        )}
      </div>
    </form>
  );
}
