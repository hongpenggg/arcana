import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LenormandResult } from '../../core/types.js';
import { closeArcanaDB, DB_NAME } from '../../storage/db.js';
import { addEntry, getEntry, listEntries, type NewEntry } from '../../storage/entries.js';
import EntryPage from './EntryPage.js';
import GrimoirePage from './GrimoirePage.js';

const LINE: LenormandResult = { systemId: 'lenormand', method: 'line-3', cards: [1, 2, 3] };
const reading = (question: string): NewEntry =>
  ({
    kind: 'reading',
    systemId: 'lenormand',
    method: 'line-3',
    seed: 'a'.repeat(32),
    question,
    result: LINE,
  }) as NewEntry;

const app = (path = '/grimoire') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/grimoire" element={<GrimoirePage />} />
        <Route path="/grimoire/:entryId" element={<EntryPage />} />
      </Routes>
    </MemoryRouter>,
  );

const fetchSpy = vi.fn();
beforeEach(() => vi.stubGlobal('fetch', fetchSpy));
afterEach(async () => {
  vi.unstubAllGlobals();
  fetchSpy.mockReset();
  await closeArcanaDB();
  await new Promise((done) => {
    indexedDB.deleteDatabase(DB_NAME).onsuccess = done;
  });
});

describe('Grimoire list', () => {
  it('points an empty Grimoire to a first reading', async () => {
    app();
    expect(await screen.findByRole('link', { name: "Draw today's card" })).toHaveAttribute('href', '/daily');
    expect(screen.getByText(/Everything here stays in this browser/)).toBeInTheDocument();
  });

  it('searches, filters by kind and tallies fit', async () => {
    await addEntry({ ...reading('About the garden'), reflection: { fit: 'did-not-fit' }, tags: ['home'] });
    await addEntry({ ...reading('About the job'), dailyDate: '2026-03-01' } as NewEntry);
    app();
    expect(await screen.findByText('2 entries')).toBeInTheDocument();
    expect(screen.getByText(/1 did not fit/)).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Search'), 'garden');
    expect(await screen.findByText('1 of 2 entries')).toBeInTheDocument();
    expect(screen.queryByText('About the job')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    await userEvent.selectOptions(screen.getByLabelText('Kind'), 'daily');
    expect(await screen.findByText('About the job')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByText('About the garden')).not.toBeInTheDocument());
    await userEvent.selectOptions(screen.getByLabelText('Kind'), '');
    await userEvent.selectOptions(screen.getByLabelText('Tag'), 'home');
    await waitFor(() => expect(screen.queryByText('About the job')).not.toBeInTheDocument());
  });

  it('imports a file and reports what it skipped', async () => {
    const good = {
      ...reading('Imported'),
      id: 'one',
      createdAt: '2026-01-02T10:00:00.000Z',
      updatedAt: '2026-01-02T10:00:00.000Z',
      notes: '',
      tags: [],
      reflection: {},
    };
    app();
    await screen.findByText('The first page is blank');
    const file = new File(
      [JSON.stringify({ app: 'arcana-mystica', version: 1, entries: [good, { id: 'bad' }] })],
      'backup.json',
      { type: 'application/json' },
    );
    await userEvent.upload(screen.getByLabelText('Import a backup'), file);
    expect(await screen.findByText(/1 record was skipped/)).toBeInTheDocument();
    expect(screen.getByText(/entries record 2/)).toBeInTheDocument();
    expect(await screen.findByText('Imported')).toBeInTheDocument();
  });

  it('clears everything only after the word is typed', async () => {
    await addEntry(reading('Keep me'));
    app();
    await userEvent.click(await screen.findByRole('button', { name: 'Clear everything' }));
    const dialog = screen.getByRole('dialog');
    const go = within(dialog).getByRole('button', { name: 'Clear everything now' });
    expect(go).toBeDisabled();
    await userEvent.type(within(dialog).getByLabelText('Type clear to confirm'), 'clear');
    await userEvent.click(go);
    expect(await screen.findByText('The first page is blank')).toBeInTheDocument();
    expect(await listEntries()).toHaveLength(0);
  });

  it('says plainly when the browser will not save', async () => {
    const real = globalThis.indexedDB;
    await closeArcanaDB();
    vi.stubGlobal('indexedDB', undefined);
    app();
    expect(await screen.findByRole('alert')).toHaveTextContent(/not letting the app save/);
    vi.stubGlobal('indexedDB', real);
  });
});

describe('Grimoire entry', () => {
  it('autosaves notes, reflection, fit and tags, sending nothing to any server', async () => {
    const saved = await addEntry(reading('What now?'));
    app(`/grimoire/${saved.id}`);
    const notes = await screen.findByLabelText('Your notes');
    await userEvent.type(notes, 'Rain all week.');
    expect(screen.getByText('Not saved yet')).toBeInTheDocument();
    fireEvent.blur(notes);
    expect(await screen.findByText('Saved')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('radio', { name: 'Did not fit' }));
    await userEvent.click(screen.getByRole('button', { name: 'Note what happened afterwards' }));
    const after = screen.getByLabelText('What happened afterwards?');
    await userEvent.type(after, 'Nothing much.');
    fireEvent.blur(after);
    await userEvent.type(screen.getByLabelText('New tag'), 'weather');
    await userEvent.click(screen.getByRole('button', { name: 'Add tag' }));
    await waitFor(async () =>
      expect(await getEntry(saved.id)).toMatchObject({
        notes: 'Rain all week.',
        tags: ['weather'],
        reflection: { fit: 'did-not-fit', outcome: 'Nothing much.' },
      }),
    );
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('keeps the text and says so when a save fails', async () => {
    const saved = await addEntry(reading('Full disk'));
    app(`/grimoire/${saved.id}`);
    const notes = await screen.findByLabelText('Your notes');
    const put = vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    await userEvent.type(notes, 'x');
    fireEvent.blur(notes);
    expect(await screen.findByRole('alert')).toHaveTextContent(/no room left/);
    put.mockRestore();
    await userEvent.click(screen.getByRole('button', { name: 'Try saving again' }));
    await waitFor(async () => expect((await getEntry(saved.id))?.notes).toBe('x'));
  });

  it('deletes only after confirmation', async () => {
    const saved = await addEntry(reading('Delete me'));
    app(`/grimoire/${saved.id}`);
    await userEvent.click(await screen.findByRole('button', { name: 'Delete entry' }));
    await userEvent.click(screen.getByRole('button', { name: 'Keep it' }));
    expect(await getEntry(saved.id)).toBeDefined();
    await userEvent.click(screen.getByRole('button', { name: 'Delete entry' }));
    await userEvent.click(screen.getByRole('button', { name: 'Delete for good' }));
    expect(await screen.findByText('The first page is blank')).toBeInTheDocument();
  });

  it('shows a crossroads session with every reading and the synthesis', async () => {
    const saved = await addEntry({
      kind: 'crossroads',
      question: 'Which way?',
      synthesis: 'Both suggest patience.',
      readings: [
        { systemId: 'lenormand', seed: 'a'.repeat(32), result: LINE, interpretation: 'First view.' },
      ],
    } as NewEntry);
    app(`/grimoire/${saved.id}`);
    expect(await screen.findByRole('heading', { level: 1, name: /Crossroads/ })).toBeInTheDocument();
    expect(screen.getByText('First view.')).toBeInTheDocument();
    expect(screen.getByText('Both suggest patience.')).toBeInTheDocument();
  });
});
