// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { setPreferences } from '../../storage/preferences.js';
import Encyclopedia from './Encyclopedia.js';
import Experience from './Experience.js';
import ResultView from './ResultView.js';

const at = (path: string, route: string, element: React.ReactNode) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path={route} element={element} />
      </Routes>
    </MemoryRouter>,
  );

beforeEach(() => setPreferences({ skipAnimations: true }));
afterEach(cleanup);

describe('Lenormand room', () => {
  it('shuffles, lays card by card, reveals, reads a pair and starts again', async () => {
    const user = userEvent.setup();
    at('/', '/', <Experience />);
    await user.click(screen.getByRole('button', { name: 'Shuffle the deck' }));
    for (let i = 0; i < 3; i++) await user.click(screen.getByRole('button', { name: 'Lay the next card' }));
    await user.click(screen.getByRole('button', { name: 'Turn the cards over' }));
    const line = screen.getByRole('group', { name: 'The line, left to right' });
    const joins = within(line).getAllByRole('button', { name: /^Read .+ with .+/ });
    expect(joins).toHaveLength(2);
    await user.click(joins[1]!);
    expect(joins[1]!.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('button', { name: 'Save to Grimoire' })).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Start again' }));
    expect(screen.getByRole('button', { name: 'Shuffle the deck' })).toBeTruthy();
  });

  it('lays a Grand Tableau and explains a chosen card', async () => {
    const user = userEvent.setup();
    at('/', '/', <Experience />);
    await user.click(screen.getByRole('radio', { name: 'Grand Tableau' }));
    await user.click(screen.getByRole('button', { name: 'Shuffle the deck' }));
    await user.click(screen.getByRole('button', { name: 'Lay all 36' }));
    await user.click(screen.getByRole('button', { name: 'Turn the cards over' }));
    const table = screen.getByRole('group', { name: 'Grand Tableau' });
    expect(within(table).getAllByRole('button')).toHaveLength(36);
    expect(within(table).getByRole('button', { pressed: true }).getAttribute('aria-label')).toMatch(/^Woman,/);
    await user.selectOptions(screen.getByLabelText('Go to a card'), '1. Rider');
    expect(within(table).getByRole('button', { pressed: true }).getAttribute('aria-label')).toMatch(/^Rider,/);
    expect(screen.getByRole('heading', { name: /^Rider in the house of the / })).toBeTruthy();
  });

  it('renders a stored result compactly without controls', () => {
    at('/', '/', <ResultView compact result={{ systemId: 'lenormand', method: 'line-3', cards: [24, 25, 27] }} />);
    expect(screen.getByText(/Engagement or marriage/)).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('searches the encyclopedia and shows one card with its pairs', async () => {
    const user = userEvent.setup();
    at('/encyclopedia/lenormand', '/encyclopedia/lenormand', <Encyclopedia />);
    await user.type(screen.getByRole('searchbox'), 'anker');
    expect(screen.getByText('1 of 36 cards')).toBeTruthy();
    cleanup();
    at('/encyclopedia/lenormand/24', '/encyclopedia/lenormand/:entryId', <Encyclopedia />);
    expect(screen.getByRole('heading', { level: 1, name: 'Heart' })).toBeTruthy();
    expect(screen.getByText(/A love letter/)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Next: Ring' })).toBeTruthy();
  });
});
