// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { atlasSources, getSource } from '../../core/sources.js';
import { cards as tarot } from '../../systems/tarot/data.js';
import { CARDS as lenormand } from '../../systems/lenormand/data.js';
import AtlasPage from './AtlasPage.js';
import { symbols } from './data/index.js';
import { entryName } from './entries.js';
import { DRAWINGS } from './Plate.js';
import { ALIASES, MOTIFS, resolveSymbol } from './resolve.js';
import { searchSymbols } from './search.js';
import SymbolPage from './SymbolPage.js';

/** Every system's data module, so a new tagging field anywhere is caught. */
const modules = import.meta.glob<Record<string, unknown>>('../../systems/*/{data,slips.a,slips.b}.ts', { eager: true });

/** Collects the strings held under any key that tags a card with Atlas symbols. */
function slugsIn(value: unknown, found: Set<string>, seen: Set<unknown>): Set<string> {
  if (typeof value !== 'object' || value === null || seen.has(value)) return found;
  seen.add(value);
  for (const [key, child] of Object.entries(value)) {
    if ((key === 'atlas' || key === 'symbols' || key === 'atlasSlugs') && Array.isArray(child)) {
      for (const slug of child) if (typeof slug === 'string') found.add(slug);
    } else slugsIn(child, found, seen);
  }
  return found;
}

afterEach(cleanup);

describe('atlas data', () => {
  const inUse = slugsIn(modules, new Set(), new Set());

  it('resolves every slug any system uses', () => {
    for (const card of tarot) for (const slug of card.atlas) expect(inUse.has(slug), slug).toBe(true);
    for (const card of lenormand) for (const slug of card.symbols) expect(inUse.has(slug), slug).toBe(true);
    expect([...inUse].filter((slug) => !resolveSymbol(slug))).toEqual([]);
  });

  it('gives every tarot and Lenormand card tag an entry, alias or motif page', () => {
    const tags = new Set([...tarot.flatMap((card) => card.atlas), ...lenormand.flatMap((card) => card.symbols)]);
    expect(new Set(tarot.flatMap((card) => card.atlas)).size).toBeGreaterThan(90);
    expect([...tags].filter((slug) => !resolveSymbol(slug))).toEqual([]);
  });

  it('points aliases at real pages and lists no unused or shadowed motif', () => {
    for (const [from, to] of Object.entries(ALIASES)) expect(resolveSymbol(to), `${from} to ${to}`).toBeDefined();
    const slugs = new Set(symbols.map((s) => s.slug));
    for (const motif of MOTIFS) {
      expect(slugs.has(motif), motif).toBe(false);
      expect([...inUse].some((slug) => resolveSymbol(slug)?.slug === motif), motif).toBe(true);
    }
    expect(resolveSymbol('owl')?.slug).toBe('bird');
    expect(resolveSymbol('constructor')).toBeUndefined();
  });

  it('covers the required symbols, each with a drawing', () => {
    const required = ['sun', 'moon', 'star', 'serpent', 'tree', 'water', 'mountain', 'bird', 'horse', 'key', 'heart', 'crossroads', 'numbers', 'circle', 'door', 'fire'];
    for (const slug of required) expect(resolveSymbol(slug)?.kind, slug).toBe('entry');
    for (const s of symbols) expect(DRAWINGS[s.slug], s.slug).toBeTruthy();
  });

  it('has no broken connection, related symbol or source', () => {
    for (const s of symbols) {
      for (const c of s.connections) expect(entryName(c.systemId, c.entryId), `${s.slug}: ${c.systemId} ${c.entryId}`).toBeTruthy();
      for (const slug of s.related) expect(resolveSymbol(slug)?.kind, `${s.slug} related ${slug}`).toBe('entry');
      for (const view of s.views) expect(view.sourceIds.length, `${s.slug} ${view.tradition}`).toBeGreaterThan(0);
      for (const id of [...s.sourceIds, ...s.views.flatMap((v) => v.sourceIds)]) expect(getSource(id), `${s.slug}: ${id}`).toBeDefined();
    }
  });

  it('cites only records that were opened or written here, and registers none it does not use', () => {
    const cited = new Set(symbols.flatMap((s) => [...s.sourceIds, ...s.views.flatMap((v) => v.sourceIds)]));
    for (const id of cited) expect(['opened', 'own'], id).toContain(getSource(id)!.basis);
    for (const record of atlasSources) if (record.id !== 'atlas-editorial') expect(cited.has(record.id), record.id).toBe(true);
  });

  it('searches text and filters by category and tradition together', () => {
    const slugs = (q: string, category = '', tradition = '') =>
      searchSymbols({ q, category, tradition } as Parameters<typeof searchSymbols>[0]).map((s) => s.slug);
    expect(slugs('owl')).toContain('bird');
    expect(slugs('Chang’e')).toEqual(['moon']);
    expect(slugs('', 'animal', 'runes')).toEqual(['horse']);
    expect(slugs('zzzz')).toEqual([]);
  });
});

function at(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/atlas" element={<AtlasPage />} />
        <Route path="/atlas/:symbolId" element={<SymbolPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('atlas pages', () => {
  it('reads filters from the address and clears them', () => {
    at('/atlas?tradition=runes&category=animal');
    expect(screen.getByRole('status').textContent).toBe(`1 of ${symbols.length} plates`);
    fireEvent.change(screen.getByLabelText('Search the atlas'), { target: { value: 'zzzz' } });
    fireEvent.click(screen.getByRole('button', { name: 'clear the search and filters' }));
    expect(screen.getByRole('status').textContent).toBe(`${symbols.length} plates`);
  });

  it('shows traditions, links to entries and offers the oracle', () => {
    at('/atlas/moon');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Moon');
    expect(screen.getByRole('heading', { name: 'Ancient Mesopotamia' })).toBeTruthy();
    const section = screen.getByRole('region', { name: 'In the oracles' });
    expect(within(section).getAllByRole('link', { name: 'The Moon' })[0]!.getAttribute('href')).toBe('/encyclopedia/tarot/major-18');
    expect(within(section).getByRole('link', { name: 'Try Lenormand' }).getAttribute('href')).toBe('/oracles/lenormand');
  });

  it('follows an alias, and gives a motif no meaning', () => {
    at('/atlas/owl');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Bird');
    cleanup();
    at('/atlas/throne');
    expect(screen.getByText(/offers no meaning/)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'King of Cups' })).toBeTruthy();
  });
});
