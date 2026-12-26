// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { definitions } from '../../core/definitions.js';
import { allSources } from '../../core/sources.js';
import SourcesPage from './SourcesPage.js';

describe('sources page', () => {
  it('lists every registered record once, grouped by system, with artwork credits', () => {
    const { container } = render(
      <MemoryRouter>
        <SourcesPage />
      </MemoryRouter>,
    );
    for (const d of definitions) expect(screen.getByRole('heading', { level: 2, name: d.name })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 2, name: 'Artwork' })).toBeTruthy();
    const listed = [...container.querySelectorAll('li > p:first-child')];
    expect(listed.length).toBe(allSources.length);
    for (const s of allSources) expect(container.textContent, s.id).toContain(`Used for: ${s.supports}`);
  });
});
