// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { allSources } from '../core/sources.js';
import { SourceList } from './SourceList.js';

const first = (basis: string) => allSources.find((s) => s.basis === basis)!;

describe('source list', () => {
  it('gives every registered record a basis', () => {
    const without = allSources.filter((s) => !['opened', 'summary', 'background', 'own'].includes(s.basis));
    expect(without.map((s) => s.id)).toEqual([]);
  });

  it.each([
    ['opened', 'Used for: ', 'Read for this app.'],
    ['summary', 'Relevant to: ', 'Known here from a catalogue record or a summary, not read directly.'],
    ['background', 'Further reading on: ', 'Not consulted for this app.'],
    ['own', '', 'Written for this app.'],
  ])('words a %s record honestly', (basis, lead, said) => {
    const record = first(basis);
    const { container } = render(<SourceList ids={[record.id]} />);
    expect(screen.getByText(`${lead}${record.supports}`)).toBeTruthy();
    expect(screen.getByText(said)).toBeTruthy();
    if (basis !== 'opened') expect(container.textContent).not.toContain('Used for');
  });
});
