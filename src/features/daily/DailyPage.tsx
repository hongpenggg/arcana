import { useEffect, useState } from 'react';
import { listDailyEntries } from '../../storage/entries.js';
import { loadEngineFor } from '../../registry.js';
import { Loading } from '../../ui/Loading.js';
import { ReadingAftermath } from '../../ui/ReadingAftermath.js';
import { RoomShell } from '../../ui/RoomShell.js';
import { ResultBlock } from '../grimoire/ResultBlock.js';
import { Calendar, type DayMark } from './Calendar.js';
import './daily.css';
import { drawFor, findDraw, type DailyDraw } from './draw.js';
import { useToday } from './useToday.js';

const spoken = (date: string) =>
  new Date(`${date}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

/** The back of the card: a midnight ground with an eight-pointed star. */
function CardBack() {
  return (
    <svg viewBox="0 0 120 200" aria-hidden="true" className="h-full w-full">
      <rect width="120" height="200" rx="8" fill="#1b1740" />
      <rect x="6" y="6" width="108" height="188" rx="5" fill="none" stroke="#e3c27a" strokeWidth="1.5" />
      <rect x="11" y="11" width="98" height="178" rx="3" fill="none" stroke="#e3c27a" strokeWidth="0.5" />
      <g fill="none" stroke="#e3c27a" strokeWidth="0.8">
        <circle cx="60" cy="100" r="34" />
        <circle cx="60" cy="100" r="26" />
        <path d="M60 52 68 92 108 100 68 108 60 148 52 108 12 100 52 92Z" />
        <path d="M84 76 66 100 84 124 60 106 36 124 54 100 36 76 60 94Z" />
      </g>
      <circle cx="60" cy="100" r="4" fill="#e3c27a" />
    </svg>
  );
}

function Today({ date, onDrawn }: { date: string; onDrawn: () => void }) {
  const [draw, setDraw] = useState<DailyDraw | null>();
  const [turned, setTurned] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string>();

  useEffect(() => {
    let live = true;
    findDraw(date).then(
      (found) => live && setDraw(found ?? null),
      () => live && setDraw(null),
    );
    return () => {
      live = false;
    };
  }, [date]);

  const turn = async () => {
    setBusy(true);
    setFailure(undefined);
    try {
      setDraw(await drawFor(date));
      setTurned(true);
      onDrawn();
    } catch {
      setFailure('The card could not be drawn. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  };

  if (draw === undefined) return <Loading label="Looking for today's card" />;

  if (draw === null) {
    return (
      <div className="flex flex-col items-center">
        <button
          type="button"
          onClick={() => void turn()}
          disabled={busy}
          className="w-56 max-w-full rounded-lg shadow-[0_0_60px_-12px_rgb(185_140_255/0.55)] sm:w-64"
        >
          <span className="block aspect-[3/5]">
            <CardBack />
          </span>
          <span className="mt-4 flex min-h-touch items-center justify-center rounded-md border border-on-ground/60 bg-accent px-5 py-2 font-bold text-accent-ink">
            {busy ? 'Turning the card' : "Turn over today's card"}
          </span>
        </button>
        {failure && (
          <p role="alert" className="mt-4 font-bold">
            {failure}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <div className={turned ? 'daily-turn' : undefined}>
        <ResultBlock result={draw.result} />
      </div>
      {draw.unsaved ? (
        <p role="alert" className="panel mt-4 max-w-reading p-4">
          Today's card could not be saved, so it may differ if you reload. {draw.unsaved}
        </p>
      ) : (
        <p className="mt-4 max-w-reading text-on-ground-muted">
          Saved to your Grimoire. This is your card for today; take from it what is useful and leave the rest.
        </p>
      )}
      <ReadingAftermath result={draw.result} seed={draw.seed} question="" method={draw.method} dailyDate={draw.date} />
    </div>
  );
}

export default function DailyPage() {
  const today = useToday();
  const [version, setVersion] = useState(0);
  const [marks, setMarks] = useState<ReadonlyMap<string, DayMark>>(() => new Map());

  useEffect(() => {
    let live = true;
    void (async () => {
      try {
        const entries = await listDailyEntries();
        const engine = entries.length > 0 ? await loadEngineFor('tarot').catch(() => undefined) : undefined;
        const next = new Map<string, DayMark>();
        for (const e of entries) {
          if (e.result.systemId !== 'tarot' || !e.dailyDate) continue;
          let label = 'saved card';
          try {
            label = engine?.summarise(e.result).headline ?? label;
          } catch {
            // Keep the plain label for a result the engine cannot read.
          }
          next.set(e.dailyDate, { entryId: e.id, label });
        }
        if (live) setMarks(next);
      } catch {
        // The card section reports storage problems.
      }
    })();
    return () => {
      live = false;
    };
  }, [version, today]);

  return (
    <RoomShell room="sanctuary" title="Daily Oracle" lede={`One tarot card for ${spoken(today)}.`}>
      <Today key={today} date={today} onDrawn={() => setVersion((v) => v + 1)} />
      <section aria-labelledby="past-days" className="mt-16 border-t border-rule pt-8">
        <h2 id="past-days" className="mb-4 text-2xl">
          Past days
        </h2>
        <Calendar today={today} marks={marks} />
      </section>
    </RoomShell>
  );
}
