import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import Encyclopedia from './Encyclopedia.js';
import Experience from './Experience.js';

describe('omikuji room', () => {
  it('shakes out a stick, opens the matching drawer, shows the slip and lets it be tied', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <Experience />
      </MemoryRouter>,
    );
    const box = screen.getByRole('button', { name: 'Shake the box' });
    box.focus();
    for (let i = 0; i < 6; i++) await user.keyboard('{Enter}');

    const drawer = screen.getByRole('button', { name: /^Open drawer \d+$/ });
    const number = Number(drawer.textContent);
    await user.click(drawer);

    expect(screen.getByRole('heading', { name: new RegExp(`Slip ${number}$`) })).toBeInTheDocument();
    expect(screen.getByText('願望')).toBeInTheDocument();
    expect(screen.getByText('待人')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Tie it on the rack' }));
    expect(screen.getByText('Your slip is tied on the rack.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Start again' }));
    expect(screen.getByRole('button', { name: 'Shake the box' })).toBeEnabled();
  });

  it('filters the index by rank and shows an entry with neighbours', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/encyclopedia/omikuji']}>
        <Routes>
          <Route path="/encyclopedia/omikuji/:entryId?" element={<Encyclopedia />} />
        </Routes>
      </MemoryRouter>,
    );
    await user.click(screen.getByRole('radio', { name: '大凶' }));
    expect(screen.getByText('2 of 50 slips')).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: /Frost on the seedlings/ }));
    expect(screen.getByRole('heading', { level: 1, name: 'Omikuji slip 17' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Next: slip 18' })).toBeInTheDocument();
  });
});
