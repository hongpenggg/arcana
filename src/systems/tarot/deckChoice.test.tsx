import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { artwork } from '../../core/artwork.js';
import Encyclopedia from './Encyclopedia.js';
import Experience from './Experience.js';

const open = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/oracles/tarot" element={<Experience />} />
        <Route path="/encyclopedia/tarot/:entryId" element={<Encyclopedia />} />
      </Routes>
    </MemoryRouter>,
  );

// Written against the real artwork list, so it still holds when pictures arrive.
const offered = artwork.marseille.length > 0;

describe('deck choices', () => {
  it.each(['/oracles/tarot', '/encyclopedia/tarot/major-11'])('offers Marseille on %s only when it has pictures', (path) => {
    open(path);
    expect(screen.queryAllByRole('radio', { name: 'Tarot de Marseille' })).toHaveLength(offered ? 1 : 0);
  });

  it('ignores ?deck=marseille while the deck has no pictures', () => {
    open('/encyclopedia/tarot/major-11?deck=marseille');
    expect(screen.getByRole('heading', { level: 1, name: offered ? 'La Justice' : 'Justice' })).toBeInTheDocument();
  });
});
