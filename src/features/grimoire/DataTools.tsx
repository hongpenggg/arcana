/** Export, import and clearing: the Grimoire lives only in this browser. */
import { useEffect, useId, useState, type ChangeEvent } from 'react';
import { toStorageError } from '../../storage/errors.js';
import { localDate } from '../../storage/entries.js';
import { clearAllData, exportData, importData, type ImportReport } from '../../storage/transfer.js';
import { Button, buttonClass } from '../../ui/Button.js';
import { Modal } from '../../ui/Modal.js';
import { download, toMarkdown } from './format.js';
import { summariseEntries } from './summaries.js';

const bytes = (n: number) =>
  n < 1024 ? `${n} bytes` : n < 1048576 ? `${Math.round(n / 1024)} KB` : n < 1073741824 ? `${(n / 1048576).toFixed(1)} MB` : `${(n / 1073741824).toFixed(1)} GB`;

export function describeImport(r: ImportReport): string {
  const line = (name: string, c: ImportReport['entries']) =>
    `${name}: ${c.added} added, ${c.updated} updated, ${c.skipped} already here`;
  return [line('Entries', r.entries), line('Spreads', r.spreads), line('Learning records', r.progress)].join('. ') + '.';
}

export function DataTools({ count, onChange }: { count: number; onChange: () => void }) {
  const id = useId();
  const [usage, setUsage] = useState<{ own: number; total?: number; quota?: number }>();
  const [report, setReport] = useState<ImportReport>();
  const [message, setMessage] = useState<string>();
  const [error, setError] = useState<string>();
  const [clearing, setClearing] = useState(false);
  const [word, setWord] = useState('');

  useEffect(() => {
    let live = true;
    void (async () => {
      try {
        const own = new Blob([JSON.stringify(await exportData())]).size;
        const estimate = await navigator.storage?.estimate?.();
        if (live) setUsage({ own, total: estimate?.usage, quota: estimate?.quota });
      } catch {
        if (live) setUsage(undefined);
      }
    })();
    return () => {
      live = false;
    };
  }, [count]);

  const run = async (task: () => Promise<void>) => {
    setError(undefined);
    setMessage(undefined);
    setReport(undefined);
    try {
      await task();
    } catch (e) {
      setError(toStorageError(e).message);
    }
  };

  const exportJson = () =>
    run(async () => {
      download(`arcana-grimoire-${localDate()}.json`, JSON.stringify(await exportData(), null, 2), 'application/json');
      setMessage('Export file downloaded.');
    });

  const exportMarkdown = () =>
    run(async () => {
      const { entries } = await exportData();
      entries.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      download(`arcana-grimoire-${localDate()}.md`, toMarkdown(entries, await summariseEntries(entries)), 'text/markdown');
      setMessage('Readable copy downloaded.');
    });

  const restore = (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    void run(async () => {
      setReport(await importData(await file.text()));
      onChange();
    }).finally(() => {
      input.value = '';
    });
  };

  const clear = () =>
    run(async () => {
      await clearAllData();
      setClearing(false);
      setWord('');
      setMessage('Everything has been cleared from this browser.');
      onChange();
    });

  return (
    <section aria-labelledby={`${id}-h`} className="mt-14 border-t border-rule pt-8 print:hidden">
      <h2 id={`${id}-h`} className="text-2xl">
        Your data
      </h2>
      <p className="mt-2 max-w-reading">
        Everything here stays in this browser, on this device. Clearing your browser data removes it, and nobody can
        recover it for you, so export a backup now and then.
      </p>
      {usage && (
        <p className="mt-2 text-sm text-on-ground-muted">
          Your saved data is about {bytes(usage.own)}.
          {usage.total !== undefined && usage.quota !== undefined &&
            ` This site is using ${bytes(usage.total)} of the ${bytes(usage.quota)} your browser allows.`}
        </p>
      )}
      <div className="mt-4 flex flex-wrap gap-3">
        <Button variant="quiet" onClick={() => void exportJson()}>
          Export a backup (JSON)
        </Button>
        <Button variant="quiet" onClick={() => void exportMarkdown()}>
          Export a readable copy (Markdown)
        </Button>
        <label className={buttonClass('quiet', 'relative cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-offset-2')}>
          Import a backup
          <input type="file" accept="application/json,.json" className="absolute inset-0 cursor-pointer opacity-0" onChange={restore} />
        </label>
        <Button variant="danger" onClick={() => setClearing(true)}>
          Clear everything
        </Button>
      </div>
      {message && (
        <p role="status" className="mt-3 font-bold">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="panel mt-3 p-3 font-bold">
          {error}
        </p>
      )}
      {report && (
        <div role="status" className="panel mt-3 max-w-reading p-4">
          <p className="font-bold">Import finished.</p>
          <p>{describeImport(report)}</p>
          {report.invalid.length > 0 && (
            <>
              <p className="mt-2">
                {report.invalid.length === 1 ? '1 record was' : `${report.invalid.length} records were`} skipped because it
                could not be read:
              </p>
              <ul className="list-disc pl-5">
                {report.invalid.map((r) => (
                  <li key={`${r.store}-${r.index}`}>
                    {r.store} record {r.index + 1}: {r.reason}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
      <Modal open={clearing} onClose={() => { setClearing(false); setWord(''); }} title="Clear everything">
        <p>
          This removes every saved reading, custom spread, learning record and preference from this browser. It cannot
          be undone.
        </p>
        <label htmlFor={`${id}-word`} className="mt-4 block font-bold">
          Type clear to confirm
        </label>
        <input id={`${id}-word`} className="field mt-1" autoComplete="off" value={word} onChange={(e) => setWord(e.target.value)} />
        <Button variant="danger" className="mt-3" disabled={word.trim().toLowerCase() !== 'clear'} onClick={() => void clear()}>
          Clear everything now
        </Button>
      </Modal>
    </section>
  );
}
