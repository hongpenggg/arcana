import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Layout } from './Layout.js';
import { titleForPath } from './routes.js';
import { search } from './searchIndex.js';

beforeEach(() => vi.stubGlobal('scrollTo', vi.fn()));

const at = (path: string) => {
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={[path]}>
      <Layout />
    </MemoryRouter>,
  );
  return user;
};

const GROUPS = ['Sanctuary', 'Oracle Library', 'Encyclopedia', 'Learn and Play', 'My Grimoire'];

describe('shell', () => {
  it('offers the five groups as disclosures that close on Escape', async () => {
    const user = at('/nope');
    const nav = screen.getByRole('navigation', { name: 'Main' });
    for (const group of GROUPS) {
      expect(within(nav).getByRole('button', { name: group })).toHaveAttribute('aria-expanded', 'false');
    }
    const library = within(nav).getByRole('button', { name: 'Oracle Library' });
    await user.click(library);
    expect(library).toHaveAttribute('aria-expanded', 'true');
    expect(within(nav).getByRole('link', { name: 'Runes' })).toHaveAttribute('href', '/oracles/runes');
    await user.keyboard('{Escape}');
    expect(library).toHaveAttribute('aria-expanded', 'false');
    expect(library).toHaveFocus();
  });

  it('opens the small-screen menu as a dialog with every group', async () => {
    const user = at('/nope');
    await user.click(screen.getByRole('button', { name: 'Menu' }));
    const sheet = screen.getByRole('dialog', { name: 'Menu' });
    for (const group of GROUPS) expect(within(sheet).getByRole('heading', { name: group })).toBeInTheDocument();
  });

  it('navigates, titles the page and moves focus to its heading', async () => {
    const user = at('/nope');
    expect(await screen.findByRole('heading', { level: 1, name: 'There is no page here' })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Browse the Oracle Library' }));
    const heading = await screen.findByRole('heading', { level: 1, name: 'Oracle Library' });
    await vi.waitFor(() => expect(heading).toHaveFocus());
    expect(document.title).toBe('Oracle Library | Arcana Mystica');
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('shows the home page with its seven doors', async () => {
    at('/');
    const doors = await screen.findByRole('list', { name: 'The seven oracles' });
    expect(within(doors).getAllByRole('link')).toHaveLength(7);
    expect(screen.getByRole('link', { name: 'Explore the Oracle Library' })).toHaveAttribute('href', '/oracles');
  });

  it('finds cards by name from the header', async () => {
    const user = at('/nope');
    await user.click(screen.getByRole('button', { name: 'Search cards and systems' }));
    await user.type(screen.getByRole('searchbox'), 'moon');
    const links = within(screen.getByRole('dialog')).getAllByRole('link');
    expect(links.map((l) => l.getAttribute('href'))).toEqual([
      '/encyclopedia/tarot/major-18',
      '/encyclopedia/lenormand/32',
    ]);
  });
});

describe('titles and search index', () => {
  it('names system pages and unknown addresses', () => {
    expect(titleForPath('/encyclopedia/runes/fehu')).toBe('Runes encyclopedia | Arcana Mystica');
    expect(titleForPath('/oracles/nothing')).toBe('Page not found | Arcana Mystica');
  });

  it('uses the shared entry ids', () => {
    expect(search('queen of cups')[0]?.to).toBe('/encyclopedia/tarot/cups-13');
    expect(search('fortuna major')[0]?.to).toBe('/encyclopedia/geomancy/fortuna-major');
  });
});
