import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { rngFromSeed } from '../../core/random.js';
import { getSource } from '../../core/sources.js';
import { FIGURES } from '../../systems/geomancy/data.js';
import { getCard } from '../../systems/tarot/data.js';
import { symbols } from '../atlas/data/index.js';
import { closeArcanaDB, DB_NAME } from '../../storage/db.js';
import { recordAnswer, resetProgress, topicProgress } from './achievements.js';
import { HISTORY_QUESTIONS } from './history-questions.js';
import InterpretPage from './InterpretPage.js';
import { makeRound, maskName, TOPICS, unrelatedCards } from './quiz.js';
import QuizzesPage from './QuizzesPage.js';

const fetchMock = vi.fn<typeof fetch>();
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

const seed = '0123456789abcdef'.repeat(2);
const figures = TOPICS.find((t) => t.id === 'figures')!;

describe('quiz generation', () => {
  it.each(TOPICS)('$id: every item gives distinct choices with one right answer', (topic) => {
    const rng = rngFromSeed(seed);
    for (const id of topic.items) {
      const q = topic.question(id, rng);
      expect(new Set(q.choices).size).toBe(q.choices.length);
      expect(q.choices[q.answer]).toBeTruthy();
      expect(q.explanation.length).toBeGreaterThan(20);
      expect(q.link?.to).toMatch(/^\/(encyclopedia|learn|atlas)\//);
    }
  });

  it('is reproducible from the seed and puts unanswered items first', () => {
    expect(makeRound(figures, rngFromSeed(seed))).toEqual(makeRound(figures, rngFromSeed(seed)));
    const known = figures.items.slice(0, 14);
    const round = makeRound(figures, rngFromSeed(seed), known);
    expect(round.slice(0, 2).map((q) => q.itemId).sort()).toEqual(figures.items.slice(14).sort());
  });

  it('never offers a meaning distractor that shares a keyword word', () => {
    const wordsIn = (id: string) => Object.values(getCard(id)!.keywords).flat().join(' ').split(/\s+/);
    for (const id of ['major-0', 'cups-2', 'swords-10']) {
      const mine = new Set(wordsIn(id).filter((w) => w.length > 3));
      expect(unrelatedCards(id).length).toBeGreaterThanOrEqual(3);
      for (const other of unrelatedCards(id)) expect(wordsIn(other).some((w) => mine.has(w))).toBe(false);
    }
  });

  it('keeps the card name out of the picture description', () => {
    const topic = TOPICS.find((t) => t.id === 'tarot-cards')!;
    for (const id of topic.items) {
      const visual = topic.question(id, rngFromSeed(seed)).visual;
      if (visual?.kind !== 'tarot') throw new Error('expected a tarot visual');
      expect(visual.description.toLowerCase()).not.toContain(getCard(id)!.name.toLowerCase());
    }
    expect(maskName('The magician raises a wand', 'The Magician')).toBe('(this card) raises a wand');
  });

  it('asks about symbols from sourced history without naming the answer', () => {
    const topic = TOPICS.find((t) => t.id === 'symbols')!;
    expect(topic.items).toEqual(symbols.map((s) => s.slug));
    for (const symbol of symbols) {
      const q = topic.question(symbol.slug, rngFromSeed(seed));
      const passage = q.prompt.slice(q.prompt.indexOf('“'));
      for (const name of [symbol.name, ...symbol.altNames]) {
        expect(passage, symbol.slug).not.toMatch(new RegExp(`\\b${name}\\b`, 'i'));
      }
      expect(q.choices[q.answer]).toBe(symbol.name);
      expect(q.sourceIds!.length).toBeGreaterThan(0);
      for (const id of q.sourceIds!) expect(getSource(id), id).toBeDefined();
    }
  });

  it('cites a registered source for every history question', () => {
    for (const q of HISTORY_QUESTIONS) for (const id of q.sourceIds) expect(getSource(id), id).toBeDefined();
  });
});

describe('learning progress', () => {
  it('earns an achievement only when every item has been answered correctly, and resets', async () => {
    await recordAnswer(figures, FIGURES[0]!.id, false);
    expect((await topicProgress(figures)).known).toEqual([]);
    for (const f of FIGURES.slice(0, 15)) await recordAnswer(figures, f.id, true);
    await recordAnswer(figures, FIGURES[0]!.id, true); // repeats do not count twice
    expect((await topicProgress(figures)).earned).toBe(false);
    await recordAnswer(figures, FIGURES[15]!.id, true);
    expect((await topicProgress(figures)).earned).toBe(true);
    await resetProgress([figures]);
    expect(await topicProgress(figures)).toEqual({ known: [], earned: false });
  });
});

const show = (page: React.ReactNode) => {
  const user = userEvent.setup();
  render(<MemoryRouter>{page}</MemoryRouter>);
  return user;
};

describe('quiz page', () => {
  it('explains the answer in words and records it', async () => {
    const user = show(<QuizzesPage />);
    await user.click(screen.getByRole('button', { name: 'Start a round: Geomantic figures' }));
    expect(screen.getByRole('img', { name: /points from head to feet/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Check answer' })).toBeDisabled();
    await user.click(screen.getAllByRole('radio')[0]!);
    await user.click(screen.getByRole('button', { name: 'Check answer' }));
    const status = screen.getByRole('status');
    expect(within(status).getByText(/^(Correct\.|Not quite\.)/)).toBeInTheDocument();
    expect(screen.getByText('Right answer')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Read about/ })).toHaveAttribute('href', expect.stringMatching(/^\/encyclopedia\/geomancy\//));
    const right = within(status).queryByText('Correct.') !== null;
    await waitFor(async () => expect((await topicProgress(figures)).known).toHaveLength(right ? 1 : 0));
    await user.click(screen.getByRole('button', { name: 'Next question' }));
    expect(screen.getByRole('heading', { name: /question 2 of 8/ })).toHaveFocus();
  });
});

describe('read it yourself', () => {
  it('hides every meaning until the reader has written their own, and needs no AI', async () => {
    const user = show(<InterpretPage />);
    await user.click(screen.getByRole('radio', { name: 'Lenormand: line of three' }));
    await user.click(screen.getByRole('button', { name: 'Lay the cards' }));
    const compare = await screen.findByRole('button', { name: 'Compare with the traditional meanings' });
    expect(compare).toBeDisabled();
    expect(screen.queryByRole('heading', { name: 'The traditional meanings' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Interpret this reading' })).not.toBeInTheDocument();
    await user.type(screen.getByRole('textbox', { name: 'Your reading' }), 'Something is arriving.');
    await user.click(compare);
    expect(screen.getByRole('heading', { name: 'The traditional meanings' })).toBeInTheDocument();
    expect(screen.getByText('Something is arriving.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Interpret this reading' })).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
