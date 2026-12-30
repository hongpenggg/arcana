import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import Encyclopedia from './Encyclopedia.js';
import Experience from './Experience.js';

const room = () =>
  render(
    <MemoryRouter>
      <Experience />
    </MemoryRouter>,
  );

describe('kau cim room', () => {
  it('shakes until a stick falls, throws the blocks and takes the lot', async () => {
    const user = userEvent.setup();
    room();
    for (let i = 0; i < 20 && screen.queryByRole('button', { name: 'Shake' }); i++) {
      await user.click(screen.getByRole('button', { name: 'Shake' }));
    }
    const number = Number(screen.getByText(/A stick has fallen: lot \d+\./).textContent?.match(/\d+/)?.[0]);
    await user.click(screen.getByRole('button', { name: 'Throw the blocks' }));
    expect(screen.getByRole('img', { name: /^Moon blocks:/ })).toBeInTheDocument();
    expect(screen.getByText(/^Throw 1: (聖筊|笑筊|陰筊)/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Take the paper lot' }));
    expect(screen.getByRole('heading', { level: 2, name: new RegExp(`Lot ${number},`) })).toBeInTheDocument();
    expect(screen.getByText('Arcana editorial translation')).toBeInTheDocument();
    await user.click(screen.getByRole('radio', { name: 'Horizontal lines' }));
    expect(screen.getByRole('radio', { name: 'Horizontal lines' })).toBeChecked();
    await user.click(screen.getByRole('button', { name: 'Start again' }));
    expect(screen.getByRole('button', { name: 'Shake' })).toBeInTheDocument();
  });

  it('draws from the educational collection when chosen, and labels it', async () => {
    const user = userEvent.setup();
    room();
    await user.click(screen.getByRole('radio', { name: 'Arcana educational lots' }));
    await user.click(screen.getByRole('button', { name: 'Let a stick fall now' }));
    await user.click(screen.getByRole('button', { name: 'Take the paper lot' }));
    expect(screen.getByText(/It is not a temple collection\./)).toBeInTheDocument();
  });

  it('shows entries for both collections', () => {
    for (const [path, title] of [
      ['/encyclopedia/kaucim/1', 'Guan Di hundred lots: lot 1'],
      ['/encyclopedia/kaucim/edu-28', 'Arcana educational lots: lot 28'],
    ] as const) {
      const view = render(
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/encyclopedia/kaucim/:entryId" element={<Encyclopedia />} />
          </Routes>
        </MemoryRouter>,
      );
      expect(screen.getByRole('heading', { level: 1, name: title })).toBeInTheDocument();
      view.unmount();
    }
  });
});
