import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { closeArcanaDB, DB_NAME } from '../../storage/db.js';
import { listSpreads, saveSpread } from '../../storage/spreads.js';
import { isTarotSpread } from '../../systems/tarot/engine.js';
import { check, toDraft, toSpread } from './model.js';
import SpreadEditorPage from './SpreadEditorPage.js';
import SpreadsPage from './SpreadsPage.js';

afterEach(async () => {
  await closeArcanaDB();
  await new Promise((done) => {
    indexedDB.deleteDatabase(DB_NAME).onsuccess = done;
  });
});

const Where = () => {
  const l = useLocation();
  return <p>at {l.pathname + l.search}</p>;
};
const app = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/spreads" element={<SpreadsPage />} />
        <Route path="/spreads/:id" element={<SpreadEditorPage />} />
        <Route path="/oracles/:system" element={<Where />} />
      </Routes>
    </MemoryRouter>,
  );

const two = {
  id: '',
  name: 'Two doors',
  description: 'A choice',
  positions: [
    { name: 'Stay', description: '', x: 0, y: 0 },
    { name: 'Go', description: '', x: 1.15, y: 0 },
  ],
};

describe('spread model', () => {
  it('flags empty names and overlapping cards', () => {
    const draft = toDraft({ ...two, positions: [two.positions[0]!, { name: '', description: '', x: 0.575, y: 0 }] });
    const errors = check(draft);
    expect(errors.valid).toBe(false);
    expect(Object.values(errors.positions)).toEqual([
      { name: 'Name this position.', place: 'Card 2 overlaps card 1. Move one of them.' },
    ]);
  });

  it('produces a spread the tarot engine accepts after storage', async () => {
    const stored = await saveSpread(toSpread(toDraft(two), ''));
    expect(isTarotSpread(stored)).toBe(true);
    expect(stored.positions.map((p) => p.x)).toEqual([0, 1.15]);
  });
});

describe('spread editor', () => {
  it('creates a spread with keyboard placement and uses it', async () => {
    app('/spreads/new');
    await userEvent.click(screen.getByRole('button', { name: 'Save spread' }));
    expect(screen.getByLabelText('Name')).toHaveAccessibleDescription('Give the spread a name.');
    expect(screen.getByLabelText('Position 1 name')).toHaveAccessibleDescription('Name this position.');
    expect(await listSpreads()).toHaveLength(0);

    await userEvent.type(screen.getByLabelText('Name'), 'Crossing');
    await userEvent.type(screen.getByLabelText('Position 1 name'), 'Here');
    await userEvent.click(screen.getByRole('button', { name: 'Add a position' }));
    await userEvent.type(screen.getByLabelText('Position 2 name'), 'There');

    const card = screen.getByRole('button', { name: /^Card 2, There/ });
    card.focus();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    expect(card).toHaveAccessibleName(/Column 3, row 3/);
    await userEvent.click(screen.getByRole('button', { name: 'Left' }));
    expect(card).toHaveAccessibleName(/Column 2, row 3/);
    await userEvent.click(screen.getByRole('button', { name: 'Move position 2 earlier' }));
    await userEvent.click(screen.getByRole('button', { name: 'Use with Lenormand' }));
    expect(await screen.findByText(/^at \/oracles\/lenormand\?spread=custom-/)).toBeInTheDocument();
    const [stored] = await listSpreads();
    expect(stored!.positions.map((p) => p.name)).toEqual(['There', 'Here']);
    expect(stored!.positions[0]).toMatchObject({ x: 0.575, y: 1.08 });
  });

  it('moves a card by dragging, snapped to the grid', () => {
    app('/spreads/new');
    const card = screen.getByRole('button', { name: /^Card 1/ });
    const rect = (width: number, height: number) => ({ left: 0, top: 0, width, height }) as DOMRect;
    card.parentElement!.getBoundingClientRect = () => rect(675, 424);
    card.getBoundingClientRect = () => rect(100, 100);
    // jsdom has no live pointer to capture for a synthetic event.
    card.setPointerCapture = () => {};
    const at = (type: string, x: number, y: number) =>
      fireEvent(card, new MouseEvent(type, { bubbles: true, clientX: x, clientY: y }));
    at('pointerdown', 10, 10);
    at('pointermove', 232, 119);
    at('pointerup', 232, 119);
    expect(card).toHaveAccessibleName(/Column 5, row 3/);
  });

  it('still says it saved after the first save changes the address', async () => {
    app('/spreads/new');
    await userEvent.type(screen.getByLabelText('Name'), 'One');
    await userEvent.type(screen.getByLabelText('Position 1 name'), 'Here');
    await userEvent.click(screen.getByRole('button', { name: 'Save spread' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Edit spread' })).toBeInTheDocument();
    expect(await screen.findByText('Spread saved')).toBeInTheDocument();
  });

  it('removes positions and offers no Lenormand line for one card', async () => {
    app('/spreads/new');
    expect(screen.queryByRole('button', { name: 'Use with Lenormand' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Add a position' }));
    await userEvent.click(screen.getByRole('button', { name: 'Remove position 2' }));
    expect(screen.queryByLabelText('Position 2 name')).not.toBeInTheDocument();
  });
});

describe('spread list', () => {
  it('duplicates, links to use and edit, and deletes after confirmation', async () => {
    const stored = await saveSpread(two);
    app('/spreads');
    expect(await screen.findByRole('link', { name: 'Use with tarot' })).toHaveAttribute(
      'href',
      `/oracles/tarot?spread=${stored.id}`,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Duplicate Two doors' }));
    expect(await screen.findByRole('heading', { name: 'Two doors (copy)' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Delete Two doors' }));
    await userEvent.click(screen.getByRole('button', { name: 'Delete spread' }));
    await waitFor(async () => expect((await listSpreads()).map((s) => s.name)).toEqual(['Two doors (copy)']));
  });

  it('edits an existing spread in place', async () => {
    const stored = await saveSpread(two);
    app(`/spreads/${stored.id}`);
    const name = await screen.findByLabelText('Name');
    await userEvent.clear(name);
    await userEvent.type(name, 'Three doors');
    await userEvent.click(screen.getByRole('button', { name: 'Save spread' }));
    expect(await screen.findByText('Spread saved')).toBeInTheDocument();
    expect((await listSpreads()).map((s) => [s.id, s.name])).toEqual([[stored.id, 'Three doors']]);
  });
});
