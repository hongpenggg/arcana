import { Link } from 'react-router';

export function Footer() {
  return (
    <footer className="border-t border-rule bg-ground text-on-ground-muted">
      <div className="mx-auto flex max-w-page flex-col gap-2 px-4 py-6 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>Readings are prompts for reflection, not predictions or professional advice.</p>
        <Link to="/sources" className="text-link inline-flex min-h-touch items-center">
          Sources and credits
        </Link>
      </div>
    </footer>
  );
}
