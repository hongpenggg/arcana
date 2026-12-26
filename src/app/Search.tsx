import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { Modal } from '../ui/Modal.js';
import { search } from './searchIndex.js';

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const results = search(query);
  const close = () => {
    setQuery('');
    onClose();
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const first = results[0];
    if (!first) return;
    close();
    void navigate(first.to);
  };
  return (
    <Modal open={open} onClose={close} title="Search cards and systems">
      <form onSubmit={submit} role="search">
        <label htmlFor="site-search" className="block text-sm">
          Name of a card, rune, figure, hexagram number or oracle
        </label>
        <input
          id="site-search"
          type="search"
          className="field mt-2"
          autoComplete="off"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </form>
      <p role="status" className="mt-3 text-sm text-muted">
        {query.trim() === ''
          ? 'Try "moon", "fehu" or "hexagram 24".'
          : results.length === 0
            ? `Nothing matches "${query}". Check the spelling or try one word of the name.`
            : `${results.length} ${results.length === 1 ? 'match' : 'matches'}`}
      </p>
      <ul className="mt-2 divide-y divide-rule">
        {results.map((r) => (
          <li key={r.to}>
            <Link to={r.to} onClick={close} className="flex min-h-touch items-center justify-between gap-4 py-2 hover:underline">
              <span className="font-bold">{r.label}</span>
              <span className="text-xs text-muted">{r.group}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Modal>
  );
}
