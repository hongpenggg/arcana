/** A month of daily draws as a grid: arrow keys move between days, Enter opens a saved one. */
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router';
import { localDate } from '../../storage/entries.js';
import { Button } from '../../ui/Button.js';

const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const parse = (day: string): Date => {
  const [y, m, d] = day.split('-').map(Number) as [number, number, number];
  return new Date(y, m - 1, d, 12);
};
const shift = (day: string, days: number): string => {
  const date = parse(day);
  date.setDate(date.getDate() + days);
  return localDate(date);
};
/** Same day number in another month, or that month's last day. */
const shiftMonth = (day: string, months: number): string => {
  const date = parse(day);
  const target = new Date(date.getFullYear(), date.getMonth() + months, 1, 12);
  const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  target.setDate(Math.min(date.getDate(), last));
  return localDate(target);
};

export interface DayMark {
  entryId: string;
  label: string;
}

export function Calendar({ today, marks }: { today: string; marks: ReadonlyMap<string, DayMark> }) {
  const [cursor, setCursor] = useState(today);
  const table = useRef<HTMLTableElement>(null);
  const moveFocus = useRef(false);

  useEffect(() => setCursor(today), [today]);
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    table.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
  }, [cursor]);

  const shown = parse(cursor);
  const month = shown.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  const first = `${cursor.slice(0, 7)}-01`;
  const lead = (parse(first).getDay() + 6) % 7;
  const length = new Date(shown.getFullYear(), shown.getMonth() + 1, 0).getDate();
  const cells: (string | null)[] = Array.from({ length: lead }, () => null);
  for (let i = 0; i < length; i++) cells.push(shift(first, i));
  while (cells.length % 7) cells.push(null);

  const onKey = (e: KeyboardEvent) => {
    const weekday = (parse(cursor).getDay() + 6) % 7;
    const moves: Record<string, () => string> = {
      ArrowLeft: () => shift(cursor, -1),
      ArrowRight: () => shift(cursor, 1),
      ArrowUp: () => shift(cursor, -7),
      ArrowDown: () => shift(cursor, 7),
      Home: () => shift(cursor, -weekday),
      End: () => shift(cursor, 6 - weekday),
      PageUp: () => shiftMonth(cursor, -1),
      PageDown: () => shiftMonth(cursor, 1),
    };
    const move = moves[e.key];
    if (!move) return;
    e.preventDefault();
    moveFocus.current = true;
    setCursor(move());
  };

  return (
    <div className="max-w-xl">
      <div className="flex items-center justify-between gap-2">
        <Button variant="quiet" aria-label="Earlier month" onClick={() => setCursor(shiftMonth(cursor, -1))}>
          Earlier
        </Button>
        <p aria-live="polite" className="font-display text-lg">
          {month}
        </p>
        <Button variant="quiet" aria-label="Later month" onClick={() => setCursor(shiftMonth(cursor, 1))} disabled={cursor.slice(0, 7) >= today.slice(0, 7)}>
          Later
        </Button>
      </div>
      <table ref={table} role="grid" aria-label={`Daily draws, ${month}`} onKeyDown={onKey} className="mt-3 w-full table-fixed border-collapse text-center">
        <thead>
          <tr>
            {WEEKDAYS.map((d) => (
              <th key={d} scope="col" abbr={d} className="py-1 text-sm font-normal text-on-ground-muted">
                {d.slice(0, 2)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: cells.length / 7 }, (_, row) => (
            <tr key={row}>
              {cells.slice(row * 7, row * 7 + 7).map((day, col) => {
                if (!day) return <td key={col} />;
                const mark = marks.get(day);
                const n = Number(day.slice(8));
                const cls = `flex h-11 w-full items-center justify-center rounded-md ${day === today ? 'border border-on-ground' : ''}`;
                return (
                  <td key={day} className="p-0.5">
                    {mark ? (
                      <Link
                        to={`/grimoire/${mark.entryId}`}
                        tabIndex={day === cursor ? 0 : -1}
                        onFocus={() => setCursor(day)}
                        aria-label={`${n}, ${mark.label}`}
                        aria-current={day === today ? 'date' : undefined}
                        className={`${cls} bg-gold font-bold text-[#140c2e]`}
                      >
                        {n}
                      </Link>
                    ) : (
                      <span
                        role="button"
                        aria-disabled="true"
                        tabIndex={day === cursor ? 0 : -1}
                        onFocus={() => setCursor(day)}
                        aria-current={day === today ? 'date' : undefined}
                        className={cls}
                      >
                        {n}
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-sm text-on-ground-muted">Gold days hold a saved card. Choose one to open it.</p>
    </div>
  );
}
