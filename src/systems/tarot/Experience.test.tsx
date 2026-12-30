import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import Encyclopedia from './Encyclopedia.js';
import Experience from './Experience.js';

// Marseille is offered only once it has pictures; give it one so that switching decks stays covered.
vi.mock('../../core/artwork.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../core/artwork.js')>();
  const artwork = { ...real.artwork, marseille: [{ ...real.artwork.rws[0]!, deck: 'marseille' as const }] };
  return { ...real, artwork };
});

const open = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/oracles/tarot" element={<Experience />} />
        <Route path="/encyclopedia/tarot" element={<Encyclopedia />} />
        <Route path="/encyclopedia/tarot/:entryId" element={<Encyclopedia />} />
      </Routes>
    </MemoryRouter>,
  );

describe('a tarot reading', () => {
  it('shuffles, lets you pick, turns over and shows meanings by position, then starts again', async () => {
    const user = userEvent.setup();
    open('/oracles/tarot');
    expect(screen.getByRole('checkbox', { name: 'Use reversed cards' })).not.toBeChecked();
    await user.click(screen.getByRole('button', { name: 'Shuffle the pack' }));
    expect(screen.getByText('0 of 3 drawn')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Face-down card 40 of 78' }));
    expect(screen.getByText('1 of 3 drawn')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Face-down card 40 of 78' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Draw for me' }));
    await user.click(screen.getByRole('button', { name: 'Turn over position 2, Present' }));
    expect(screen.getByText('1 of 3 turned over')).toBeInTheDocument();
    const meanings = screen.getByRole('region', { name: 'Meanings' });
    expect(within(meanings).getAllByRole('button', { name: 'Turn over this card' })).toHaveLength(2);
    await user.click(screen.getByRole('button', { name: 'Turn all over' }));
    expect(within(meanings).getAllByRole('link')).toHaveLength(3);
    expect(screen.getByRole('button', { name: /Save to Grimoire/ })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Start again' }));
    expect(screen.getByRole('button', { name: 'Shuffle the pack' })).toBeInTheDocument();
  });

  it('can be drawn with the keyboard', async () => {
    const user = userEvent.setup();
    open('/oracles/tarot?spread=single');
    await user.click(screen.getByRole('button', { name: 'Shuffle the pack' }));
    screen.getByRole('button', { name: 'Face-down card 40 of 78' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: 'Face-down card 41 of 78' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.getByText('0 of 1 turned over')).toBeInTheDocument();
    // That was the last card: the fan has gone and focus is on the spread.
    expect(within(screen.getByRole('region', { name: 'Your spread' })).getByRole('heading', { level: 2 })).toHaveFocus();
  });

  it('keeps keyboard focus in the fan after a card is taken', async () => {
    const user = userEvent.setup();
    open('/oracles/tarot');
    await user.click(screen.getByRole('button', { name: 'Shuffle the pack' }));
    screen.getByRole('button', { name: 'Face-down card 40 of 78' }).focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'Face-down card 41 of 78' })).toHaveFocus();
  });

  it('honours ?spread= and guides a first reading with ?tutorial=1', async () => {
    const user = userEvent.setup();
    const first = open('/oracles/tarot?spread=celtic-cross');
    expect(screen.getByRole('radio', { name: /Celtic Cross/ })).toBeChecked();
    first.unmount();
    open('/oracles/tarot?tutorial=1');
    const coach = screen.getByRole('complementary', { name: 'Guided first reading' });
    expect(coach).toHaveTextContent('Shuffle the pack');
    await user.click(screen.getByRole('button', { name: 'Shuffle the pack' }));
    expect(coach).toHaveTextContent('Pick any three cards');
    await user.click(screen.getByRole('button', { name: 'Draw for me' }));
    expect(coach).toHaveTextContent('Tap a card');
    await user.click(screen.getByRole('button', { name: 'Turn all over' }));
    expect(coach).toHaveTextContent('as one sentence');
  });
});

describe('the encyclopedia', () => {
  it('filters by suit and searches keywords in the chosen orientation', async () => {
    const user = userEvent.setup();
    open('/encyclopedia/tarot');
    expect(screen.getByRole('status')).toHaveTextContent('78 cards');
    await user.click(screen.getByRole('radio', { name: 'Cups' }));
    expect(screen.getByRole('status')).toHaveTextContent('14 cards');
    await user.type(screen.getByRole('searchbox'), 'grief');
    expect(screen.getByRole('status')).toHaveTextContent('1 card');
    await user.click(screen.getByRole('radio', { name: 'Reversed' }));
    expect(screen.getByRole('status')).toHaveTextContent('0 cards');
  });

  it('shows a card under either deck', async () => {
    const user = userEvent.setup();
    open('/encyclopedia/tarot/major-11');
    expect(screen.getByRole('heading', { level: 1, name: 'Justice' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'scales' })).toHaveAttribute('href', '/atlas/scales');
    await user.click(screen.getByRole('radio', { name: 'Tarot de Marseille' }));
    expect(screen.getByRole('heading', { level: 1, name: 'La Justice' })).toBeInTheDocument();
    expect(screen.queryByText(/A\. E\. Waite on the card/)).not.toBeInTheDocument();
  });
});
