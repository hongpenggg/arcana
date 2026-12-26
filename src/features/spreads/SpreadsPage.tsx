import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { LIMITS } from '../../core/limits.js';
import type { StoredSpread } from '../../storage/db.js';
import { toStorageError } from '../../storage/errors.js';
import { deleteSpread, listSpreads, saveSpread } from '../../storage/spreads.js';
import { Button, buttonClass } from '../../ui/Button.js';
import { Loading } from '../../ui/Loading.js';
import { Modal } from '../../ui/Modal.js';
import { RoomShell } from '../../ui/RoomShell.js';
import { Cloth } from './Cloth.js';
import { fitsLenormand, fitsTarot, toDraft } from './model.js';

export default function SpreadsPage() {
  const [spreads, setSpreads] = useState<StoredSpread[]>();
  const [error, setError] = useState<string>();
  const [doomed, setDoomed] = useState<StoredSpread>();

  const load = useCallback(async () => {
    try {
      setSpreads(await listSpreads());
      setError(undefined);
    } catch (e) {
      setError(toStorageError(e).message);
    }
  }, []);
  useEffect(() => void load(), [load]);

  const act = async (task: () => Promise<unknown>) => {
    try {
      await task();
      await load();
    } catch (e) {
      setError(toStorageError(e).message);
    }
  };

  const duplicate = (s: StoredSpread) =>
    act(() => saveSpread({ ...s, id: '', name: `${s.name} (copy)`.slice(-LIMITS.spreadName) }));

  return (
    <RoomShell room="tarot" title="Saved spreads" lede="Lay out your own positions, then read into them with tarot or a Lenormand line.">
      <Link to="/spreads/new" className={buttonClass('primary')}>
        Create a spread
      </Link>
      {error && (
        <p role="alert" className="panel mt-5 max-w-reading p-4 font-bold">
          {error}
        </p>
      )}
      {!spreads && !error && <Loading label="Fetching your spreads" />}
      {spreads?.length === 0 && (
        <p className="mt-6 max-w-reading">
          You have not made a spread yet. Start with two or three positions that match a question you often ask.
        </p>
      )}
      {spreads && spreads.length > 0 && (
        <ul className="mt-8 border-t border-rule">
          {spreads.map((s) => (
            <li key={s.id} className="grid gap-4 border-b border-rule py-6 sm:grid-cols-[14rem_1fr]">
              <div className="max-w-56">
                <Cloth positions={toDraft(s).positions} />
              </div>
              <div className="min-w-0 [overflow-wrap:anywhere]">
                <h2 className="text-xl">{s.name}</h2>
                <p className="text-on-ground-muted">
                  {s.positions.length} {s.positions.length === 1 ? 'position' : 'positions'}
                </p>
                {s.description && <p className="mt-1 max-w-reading">{s.description}</p>}
                <div className="mt-4 flex flex-wrap gap-2">
                  {fitsTarot(s.positions.length) && (
                    <Link to={`/oracles/tarot?spread=${encodeURIComponent(s.id)}`} className={buttonClass('primary')}>
                      Use with tarot
                    </Link>
                  )}
                  {fitsLenormand(s.positions.length) && (
                    <Link to={`/oracles/lenormand?spread=${encodeURIComponent(s.id)}`} className={buttonClass('quiet')}>
                      Use with Lenormand
                    </Link>
                  )}
                  <Link to={`/spreads/${encodeURIComponent(s.id)}`} className={buttonClass('quiet')} aria-label={`Edit ${s.name}`}>
                    Edit
                  </Link>
                  <Button variant="quiet" aria-label={`Duplicate ${s.name}`} onClick={() => void duplicate(s)}>
                    Duplicate
                  </Button>
                  <Button variant="quiet" aria-label={`Delete ${s.name}`} onClick={() => setDoomed(s)}>
                    Delete
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Modal open={Boolean(doomed)} onClose={() => setDoomed(undefined)} title="Delete this spread?">
        <p>
          “{doomed?.name}” will be removed. Readings already saved with it keep their own copy of the positions.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button variant="quiet" onClick={() => setDoomed(undefined)}>
            Keep it
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              const s = doomed!;
              setDoomed(undefined);
              void act(() => deleteSpread(s.id));
            }}
          >
            Delete spread
          </Button>
        </div>
      </Modal>
    </RoomShell>
  );
}
