import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { Modal } from './Modal.js';

function Harness() {
  const [open, setOpen] = useState(false);
  return (
    <div data-room="runes">
      <button type="button" onClick={() => setOpen(true)}>
        Open
      </button>
      <button type="button">Outside</button>
      <Modal open={open} onClose={() => setOpen(false)} title="Details">
        <button type="button">First inside</button>
        <button type="button">Last inside</button>
      </Modal>
    </div>
  );
}

describe('Modal', () => {
  it('keeps focus inside, closes on Escape and returns focus to the opener', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const opener = screen.getByRole('button', { name: 'Open' });
    await user.click(opener);

    const dialog = screen.getByRole('dialog', { name: 'Details' });
    const close = screen.getByRole('button', { name: 'Close' });
    expect(close).toHaveFocus();
    expect(dialog.closest('[data-room]')).toHaveAttribute('data-room', 'runes');

    await user.tab();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Last inside' })).toHaveFocus();
    await user.tab();
    expect(close).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole('button', { name: 'Last inside' })).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
  });
});
