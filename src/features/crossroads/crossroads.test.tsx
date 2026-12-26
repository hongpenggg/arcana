import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LIMITS } from '../../core/limits.js';
import type { CrossroadsSession, InterpretRequest } from '../../core/types.js';
import { loadEngineFor } from '../../registry.js';
import { closeArcanaDB, DB_NAME } from '../../storage/db.js';
import { listEntries } from '../../storage/entries.js';
import CrossroadsPage from './CrossroadsPage.js';
import { castFor, synthesisRequest } from './session.js';

const reply = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const fetchMock = vi.fn<typeof fetch>();
const sent = () => fetchMock.mock.calls.map((c) => JSON.parse(c[1]!.body as string) as InterpretRequest);

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  localStorage.clear();
});
afterEach(async () => {
  vi.unstubAllGlobals();
  await closeArcanaDB();
  await new Promise((done) => {
    indexedDB.deleteDatabase(DB_NAME).onsuccess = done;
  });
});

describe('casting', () => {
  it('uses the system’s own engine and is reproducible from the seed', async () => {
    const a = await castFor('runes', 'ab'.repeat(16));
    const b = await castFor('runes', 'ab'.repeat(16));
    expect(a.result).toEqual(b.result);
    expect((await loadEngineFor('runes')).validate(a.result)).toBe(true);
    expect((await castFor('runes')).seed).not.toBe((await castFor('runes')).seed);
  });

  it('keeps the comparison request inside the server limits', async () => {
    const casts = [await castFor('runes'), await castFor('omikuji'), await castFor('geomancy')];
    const long = '漢'.repeat(9000);
    const request = synthesisRequest('q'.repeat(500), casts, { runes: long, omikuji: long, geomancy: long });
    expect(new TextEncoder().encode(JSON.stringify(request)).length).toBeLessThanOrEqual(LIMITS.requestBytes);
    if (request.kind !== 'crossroads') throw new Error('wrong kind');
    for (const r of request.readings) {
      expect(r.interpretation!.length).toBeGreaterThan(0);
      expect(r.interpretation!.length).toBeLessThanOrEqual(LIMITS.crossroadsInterpretation);
    }
  });
});

async function castTwo() {
  const user = userEvent.setup();
  render(
    <MemoryRouter>
      <CrossroadsPage />
    </MemoryRouter>,
  );
  const begin = screen.getByRole('button', { name: 'Begin the readings' });
  await user.click(screen.getByRole('checkbox', { name: 'Runes' }));
  await user.click(screen.getByRole('checkbox', { name: 'Omikuji' }));
  expect(begin).toBeDisabled(); // a question is required
  await user.type(screen.getByRole('textbox', { name: 'Your question' }), 'What should I consider?');
  await user.click(begin);
  // One at a time, in the chosen order.
  expect(screen.queryByRole('button', { name: 'Draw an omikuji slip' })).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Draw the runes' }));
  await user.click(await screen.findByRole('button', { name: 'Draw an omikuji slip' }));
  await screen.findByRole('button', { name: 'Interpret each reading' });
  return user;
}

describe('Crossroads page', () => {
  it('allows no more than three systems', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <CrossroadsPage />
      </MemoryRouter>,
    );
    for (const name of ['Runes', 'Omikuji', 'Geomancy']) await user.click(screen.getByRole('checkbox', { name }));
    expect(screen.getByRole('checkbox', { name: 'Tarot' })).toBeDisabled();
  });

  it('interprets each alone, retries the one that failed, then compares and saves', async () => {
    let omikujiFails = true;
    fetchMock.mockImplementation(async (_url, init) => {
      const body = JSON.parse(init!.body as string) as InterpretRequest;
      if (body.kind === 'crossroads') return reply(200, { text: 'They frame it differently.' });
      if (body.kind === 'reading' && body.result.systemId === 'omikuji' && omikujiFails)
        return reply(429, { error: { code: 'rate_limited', message: 'slow down' } });
      return reply(200, { text: `About ${body.result.systemId}.` });
    });
    const user = await castTwo();
    await user.click(screen.getByRole('button', { name: 'Interpret each reading' }));
    expect(await screen.findByText('About runes.')).toBeInTheDocument();
    const alert = await screen.findByRole('alert');
    for (const request of sent()) {
      expect(request.kind).toBe('reading');
      expect(Object.keys(request).sort()).toEqual(['kind', 'question', 'result', 'style']);
    }

    // The comparison is possible with one interpretation missing.
    await user.click(screen.getByRole('button', { name: 'Compare the readings' }));
    expect(await screen.findByText('They frame it differently.')).toBeInTheDocument();
    const first = sent().at(-1)!;
    if (first.kind !== 'crossroads') throw new Error('wrong kind');
    expect(first.readings.map((r) => [r.result.systemId, r.interpretation])).toEqual([
      ['runes', 'About runes.'],
      ['omikuji', undefined],
    ]);

    await user.click(screen.getByRole('button', { name: 'Save to Grimoire' }));
    await screen.findByRole('link', { name: 'Open the entry and reflect' });

    omikujiFails = false;
    await user.click(within(alert).getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('About omikuji.')).toBeInTheDocument();

    // The saved entry follows the later interpretation.
    await waitFor(async () => {
      const [entry] = (await listEntries()) as CrossroadsSession[];
      expect(entry!.readings.map((r) => r.interpretation)).toEqual(['About runes.', 'About omikuji.']);
      expect(entry!.synthesis).toBe('They frame it differently.');
      expect(entry!.question).toBe('What should I consider?');
      expect(entry!.readings[0]!.seed).toMatch(/^[0-9a-f]{32}$/);
    });
  });

  it('is complete without any AI request', async () => {
    await castTwo();
    expect(screen.getByRole('heading', { name: 'How these systems approach a question' })).toBeInTheDocument();
    expect(screen.getByText(/proves nothing about your question/)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
