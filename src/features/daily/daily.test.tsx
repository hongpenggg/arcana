import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { closeArcanaDB, DB_NAME } from '../../storage/db.js';
import { listDailyEntries, localDate } from '../../storage/entries.js';
import { Calendar } from './Calendar.js';
import DailyPage from './DailyPage.js';
import { drawFor } from './draw.js';

const zone = process.env.TZ;
afterEach(async () => {
  vi.useRealTimers();
  process.env.TZ = zone;
  await closeArcanaDB();
  await new Promise((done) => {
    indexedDB.deleteDatabase(DB_NAME).onsuccess = done;
  });
});

const page = () =>
  render(
    <MemoryRouter>
      <DailyPage />
    </MemoryRouter>,
  );

/** Only the clock and timeouts, so IndexedDB keeps running. */
const clockAt = (iso: string) => {
  vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'], shouldAdvanceTime: true });
  vi.setSystemTime(new Date(iso));
};

describe('local date', () => {
  beforeEach(() => clockAt('2026-03-01T23:30:00Z'));

  it.each([
    ['Pacific/Auckland', '2026-03-02'],
    ['UTC', '2026-03-01'],
    ['America/Los_Angeles', '2026-03-01'],
  ])('uses the calendar date in %s', async (tz, date) => {
    process.env.TZ = tz;
    expect(localDate()).toBe(date);
    expect((await drawFor(localDate())).date).toBe(date);
    expect((await listDailyEntries())[0]?.dailyDate).toBe(date);
  });
});

describe('Daily Oracle', () => {
  it('draws once per date and shows the same card again', async () => {
    const [a, b] = await Promise.all([drawFor('2026-03-01'), drawFor('2026-03-01')]);
    expect(b.seed).toBe(a.seed);
    expect((await drawFor('2026-03-01')).result).toEqual(a.result);
    expect(a.result.spread.id).toBe('single');
    expect(await listDailyEntries()).toHaveLength(1);
  });

  it('saves on turning over, and offers no redraw on a second visit', async () => {
    const first = page();
    await userEvent.click(await screen.findByRole('button', { name: /Turn over today's card/ }));
    expect(await screen.findByText(/Saved to your Grimoire/)).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: 'Saved to Grimoire' })).toBeDisabled();
    first.unmount();
    page();
    expect(await screen.findByText(/Saved to your Grimoire/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Turn over/ })).not.toBeInTheDocument();
    expect(await listDailyEntries()).toHaveLength(1);
    expect(screen.queryByText(/streak|missed/i)).not.toBeInTheDocument();
  });

  it('rolls over to a fresh card at local midnight', async () => {
    process.env.TZ = 'Europe/London';
    clockAt('2026-03-01T23:59:00Z');
    page();
    await userEvent.click(await screen.findByRole('button', { name: /Turn over today's card/ }));
    await screen.findByText(/Saved to your Grimoire/);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(61_000);
    });
    expect(await screen.findByRole('button', { name: /Turn over today's card/ })).toBeInTheDocument();
    expect(screen.getByText(/Monday 2 March|Monday, 2 March/)).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('link', { name: /^1, / })).toBeInTheDocument());
  });
});

describe('calendar', () => {
  it('moves with arrow and page keys and links saved days', () => {
    render(
      <MemoryRouter>
        <Calendar today="2026-03-15" marks={new Map([['2026-03-14', { entryId: 'e1', label: 'The Star' }]])} />
      </MemoryRouter>,
    );
    const focused = () => document.activeElement as HTMLElement;
    const start = screen.getByText('15');
    start.focus();
    fireEvent.keyDown(start, { key: 'ArrowLeft' });
    expect(focused()).toBe(screen.getByRole('link', { name: '14, The Star' }));
    expect(focused()).toHaveAttribute('href', '/grimoire/e1');
    fireEvent.keyDown(focused(), { key: 'ArrowUp' });
    expect(focused()).toHaveTextContent('7');
    fireEvent.keyDown(focused(), { key: 'PageUp' });
    expect(screen.getByRole('grid', { name: 'Daily draws, February 2026' })).toBeInTheDocument();
    expect(focused()).toHaveTextContent('7');
    expect(screen.getByRole('button', { name: 'Later month' })).toBeEnabled();
  });
});
