import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { OracleResult } from '../core/types.js';
import { closeArcanaDB, DB_NAME } from '../storage/db.js';
import { listEntries } from '../storage/entries.js';
import { ReadingAftermath } from './ReadingAftermath.js';

const result: OracleResult = { systemId: 'omikuji', collectionId: 'test', number: 7 };

const reply = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const fetchMock = vi.fn<typeof fetch>();
const sent = (call: number) => JSON.parse(fetchMock.mock.calls[call]![1]!.body as string);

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

const setup = () => {
  const user = userEvent.setup();
  render(
    <MemoryRouter>
      <ReadingAftermath result={result} seed="abc123" question="  What now?  " method="draw" />
    </MemoryRouter>,
  );
  return user;
};

describe('ReadingAftermath', () => {
  it('sends the chosen style and shows the interpretation', async () => {
    fetchMock.mockResolvedValueOnce(reply(200, { text: 'Patience is the thread here.' }));
    const user = setup();
    await user.click(screen.getByRole('radio', { name: 'Practical' }));
    await user.click(screen.getByRole('button', { name: 'Interpret this reading' }));
    expect(await screen.findByText('Patience is the thread here.')).toBeInTheDocument();
    expect(sent(0)).toEqual({ kind: 'reading', result, question: 'What now?', style: 'practical' });
  });

  it('says the reading stands without the AI, and retries on request', async () => {
    fetchMock
      .mockResolvedValueOnce(reply(429, { error: { code: 'rate_limited', message: 'slow', retryAfter: 30 } }))
      .mockResolvedValueOnce(reply(200, { text: 'Second time lucky.' }));
    const user = setup();
    await user.click(screen.getByRole('button', { name: 'Interpret this reading' }));
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('The traditional meanings above are the complete reading.');
    expect(alert).toHaveTextContent('30 seconds');
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Second time lucky.')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('offers no retry when interpretation is not set up', async () => {
    fetchMock.mockResolvedValueOnce(reply(503, { error: { code: 'not_configured', message: 'no key' } }));
    const user = setup();
    await user.click(screen.getByRole('button', { name: 'Interpret this reading' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('not set up');
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument();
  });

  it('asks follow-ups with the earlier turns as context', async () => {
    fetchMock
      .mockResolvedValueOnce(reply(200, { text: 'The interpretation.' }))
      .mockResolvedValueOnce(reply(200, { text: 'First answer.' }))
      .mockResolvedValueOnce(reply(200, { text: 'Second answer.' }));
    const user = setup();
    await user.click(screen.getByRole('button', { name: 'Interpret this reading' }));
    await user.click(await screen.findByRole('button', { name: 'What is the main tension here?' }));
    await screen.findByText('First answer.');
    await user.type(screen.getByRole('textbox', { name: 'Your follow-up question' }), 'And next?');
    await user.click(screen.getByRole('button', { name: 'Ask' }));
    await screen.findByText('Second answer.');
    expect(sent(2)).toMatchObject({
      kind: 'followup',
      interpretation: 'The interpretation.',
      message: 'And next?',
      history: [
        { role: 'user', content: 'What is the main tension here?' },
        { role: 'assistant', content: 'First answer.' },
      ],
    });
  });

  it('saves to the Grimoire once, keeping the conversation only when asked', async () => {
    fetchMock
      .mockResolvedValueOnce(reply(200, { text: 'The interpretation.' }))
      .mockResolvedValueOnce(reply(200, { text: 'An answer.' }));
    const user = setup();
    await user.click(screen.getByRole('button', { name: 'Interpret this reading' }));
    await user.click(await screen.findByRole('button', { name: 'What is the main tension here?' }));
    await screen.findByText('An answer.');
    await user.type(screen.getByRole('textbox', { name: 'What stood out to you?' }), 'The bridge');
    await user.click(screen.getByRole('button', { name: 'Save to Grimoire' }));

    expect(await screen.findByRole('button', { name: 'Saved to Grimoire' })).toBeDisabled();
    let entries = await listEntries();
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({
      kind: 'reading',
      seed: 'abc123',
      question: 'What now?',
      interpretation: 'The interpretation.',
      reflection: { stoodOut: 'The bridge' },
    });
    expect((entries[0] as { conversation?: unknown }).conversation).toBeUndefined();

    await user.click(screen.getByRole('checkbox', { name: /keep the follow-up conversation/i }));
    await waitFor(async () => {
      entries = await listEntries();
      expect(entries[0]).toHaveProperty('conversation.length', 2);
    });
  });
});
