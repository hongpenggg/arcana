import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import Encyclopedia from './Encyclopedia.js';
import Experience from './Experience.js';

const app = (element: React.ReactNode, path = '/') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/" element={element} />
        <Route path="/encyclopedia/:systemId" element={element} />
        <Route path="/encyclopedia/:systemId/:entryId" element={element} />
      </Routes>
    </MemoryRouter>,
  );

describe('rune room', () => {
  it('draws three staves by hand, shows the layers and starts again', async () => {
    const user = userEvent.setup();
    app(<Experience />);
    await user.click(screen.getByRole('button', { name: 'Open the cloth' }));
    await user.click(screen.getByRole('button', { name: 'Stave 5' }));
    expect(screen.getByRole('button', { name: 'Stave 5, taken' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Stave 12' }));
    expect(screen.queryByRole('heading', { name: 'Modern reading' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Stave 20' }));
    expect(screen.getAllByRole('heading', { name: 'Modern reading' })).toHaveLength(3);
    expect(screen.getAllByRole('heading', { name: 'The medieval rune poems' })).toHaveLength(3);
    expect(screen.getByRole('button', { name: /Save to Grimoire/ })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Start again' }));
    expect(screen.getByRole('button', { name: 'Open the cloth' })).toBeInTheDocument();
  });

  it('filters the index and opens an entry', async () => {
    const user = userEvent.setup();
    const view = app(<Encyclopedia />, '/encyclopedia/runes');
    await user.selectOptions(screen.getByLabelText('Group'), '2');
    expect(screen.getByText('8 of 24 runes.')).toBeInTheDocument();
    view.unmount();
    app(<Encyclopedia />, '/encyclopedia/runes/gebo');
    expect(screen.getByRole('heading', { level: 1, name: '*gebō' })).toBeInTheDocument();
    expect(screen.getAllByText('No stanza for this rune.')).toHaveLength(2);
  });
});
