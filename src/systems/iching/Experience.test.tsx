import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import Encyclopedia from './Encyclopedia.js';
import Experience from './Experience.js';
import ResultView from './ResultView.js';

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

describe('the I Ching room', () => {
  it('tosses six times, shows the reading and starts again', async () => {
    const user = userEvent.setup();
    app(<Experience />);
    await user.click(screen.getByRole('button', { name: 'Take up the coins' }));
    for (let i = 0; i < 6; i++) {
      expect(screen.queryByRole('heading', { name: 'Judgment' })).not.toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Toss the coins' }));
    }
    expect((await screen.findAllByRole('heading', { name: 'Judgment' })).length).toBeGreaterThan(0);
    expect(screen.getByRole('heading', { name: 'Changing lines' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save to Grimoire' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Start again' }));
    expect(screen.getByRole('button', { name: 'Take up the coins' })).toBeInTheDocument();
  });

  it('walks through the yarrow changes by keyboard, then finishes', async () => {
    const user = userEvent.setup();
    app(<Experience />);
    await user.click(screen.getByRole('radio', { name: /Yarrow stalks/ }));
    await user.click(screen.getByRole('button', { name: 'Lay out the stalks' }));
    expect(screen.getByText('49 stalks in the heap')).toBeInTheDocument();
    screen.getByRole('button', { name: 'Divide the heap' }).focus();
    await user.keyboard('{Enter}');
    const aside = screen.getByRole('list', { name: 'Stalks set aside for this line' });
    expect(within(aside).getByText(/Change 1: (5|9) set aside/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Divide the heap' }));
    await user.click(screen.getByRole('button', { name: 'Divide, and draw the line' }));
    expect(screen.getByRole('heading', { name: 'Second line of six' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Cast this line' }));
    expect(screen.getByRole('heading', { name: 'Third line of six' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Cast the rest' }));
    expect(await screen.findByRole('heading', { name: 'Changing lines' })).toBeInTheDocument();
  });

  it('renders a saved cast on its own, with the Chinese switchable', async () => {
    const user = userEvent.setup();
    app(
      <ResultView
        result={{ systemId: 'iching', method: 'coins', lines: [9, 8, 8, 8, 8, 8], trace: [[3, 3, 3], [3, 3, 2], [3, 3, 2], [3, 3, 2], [3, 3, 2], [3, 3, 2]] }}
      />,
    );
    expect(screen.getByRole('heading', { name: /Return/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Relating hexagram' })).toBeInTheDocument();
    expect(screen.getAllByText('不遠復，无祇悔，元吉。').length).toBeGreaterThan(0);
    await user.click(screen.getByRole('radio', { name: 'Simplified' }));
    expect(screen.getAllByText('不远复，无祇悔，元吉。').length).toBeGreaterThan(0);
    await user.click(screen.getByRole('checkbox', { name: 'Show Chinese' }));
    expect(screen.queryByText('亨。出入无疾，朋来无咎。反复其道，七日来复，利有攸往。')).not.toBeInTheDocument();
  });

  it('searches the encyclopedia and links neighbours on an entry', async () => {
    const user = userEvent.setup();
    const view = app(<Encyclopedia />, '/encyclopedia/iching');
    expect(screen.getByRole('table')).toBeInTheDocument();
    await user.type(screen.getByRole('searchbox'), 'fu');
    expect(screen.getByRole('link', { name: /24\. Return/ })).toBeInTheDocument();
    view.unmount();
    app(<Encyclopedia />, '/encyclopedia/iching/1');
    expect(screen.getByRole('heading', { level: 1, name: 'Hexagram 1: The Creative' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Next: 2/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Previous: 64/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /用九/ })).toBeInTheDocument();
  });
});
