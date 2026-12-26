import { fireEvent, render, screen } from '@testing-library/react';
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

describe('geomancy room', () => {
  it('takes a reading from sand to full chart and starts again', async () => {
    const user = userEvent.setup();
    app(<Experience />);
    await user.click(screen.getByRole('button', { name: 'Smooth the sand' }));
    const first = screen.getByRole('button', { name: /^Line 1:/ });
    for (let i = 0; i < 5; i++) fireEvent.click(first);
    expect(screen.getByRole('img', { name: /points, [12] left after pairing/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Line 2:/ })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Strike the rest for me' }));
    expect(screen.getAllByRole('img', { name: /left after pairing/ })).toHaveLength(16);
    await user.click(screen.getByRole('button', { name: 'Raise the shield' }));
    await user.click(screen.getByRole('button', { name: 'Next step' }));
    expect(screen.getByRole('button', { name: /^First Daughter:/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Judge:/ })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Show the full chart' }));
    await user.click(screen.getByRole('button', { name: /^Right Witness:/ }));
    expect(screen.getByRole('heading', { name: /^Right Witness: .*,/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Save to Grimoire/ })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Start again' }));
    expect(screen.getByRole('button', { name: 'Smooth the sand' })).toBeInTheDocument();
  });

  it('filters the figures and opens an entry', async () => {
    const user = userEvent.setup();
    const view = app(<Encyclopedia />, '/encyclopedia/geomancy');
    await user.selectOptions(screen.getByLabelText('Planet'), 'Saturn');
    expect(screen.getByText('2 of 16 figures.')).toBeInTheDocument();
    view.unmount();
    app(<Encyclopedia />, '/encyclopedia/geomancy/puer');
    expect(screen.getByRole('heading', { level: 1, name: 'Puer' })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'Puella' }).length).toBeGreaterThan(0);
  });
});
