import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { QUESTION_MAX, QuestionField } from './QuestionField.js';

function Harness() {
  const [value, setValue] = useState('');
  return <QuestionField value={value} onChange={setValue} suggestions={['What am I not seeing?']} />;
}

describe('QuestionField', () => {
  it('is labelled as optional, counts characters and takes a suggestion', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const field = screen.getByRole('textbox', { name: /optional/i });
    expect(field).toHaveAttribute('maxlength', String(QUESTION_MAX));
    await user.type(field, 'Why?');
    expect(screen.getByText(`4 of ${QUESTION_MAX} characters`)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'What am I not seeing?' }));
    expect(field).toHaveValue('What am I not seeing?');
  });
});
