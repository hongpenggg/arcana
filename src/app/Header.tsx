import { useEffect, useId, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { Modal } from '../ui/Modal.js';
import { NAV_GROUPS, type NavGroup } from './nav.js';
import { SearchDialog } from './Search.js';

const current = (to: string, path: string) => (to === path ? ('page' as const) : undefined);

function Disclosure({
  group,
  open,
  setOpen,
  alignEnd,
}: {
  group: NavGroup;
  open: boolean;
  setOpen: (open: boolean) => void;
  alignEnd: boolean;
}) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const { pathname } = useLocation();
  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Escape and focus-out bubble up from the button and links inside.
    <li
      className="relative"
      onBlur={(e) => {
        if (open && !e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          setOpen(false);
          button.current?.focus();
        }
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={(e) => {
          // Safari does not focus buttons on click; blur handling relies on it.
          e.currentTarget.focus();
          setOpen(!open);
        }}
        className="flex min-h-touch items-center gap-1.5 rounded-md px-3 text-sm hover:underline aria-expanded:underline"
      >
        {group.label}
        <svg aria-hidden="true" viewBox="0 0 10 6" className={`h-1.5 w-2.5 ${open ? 'rotate-180' : ''}`}>
          <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </button>
      <ul
        id={id}
        hidden={!open}
        className={`panel absolute top-full z-40 mt-1 w-72 py-2 shadow-2xl ${alignEnd ? 'right-0' : 'left-0'}`}
      >
        {group.links.map((link) => (
          <li key={link.to}>
            <Link
              to={link.to}
              aria-current={current(link.to, pathname)}
              onClick={() => setOpen(false)}
              className="flex min-h-touch items-center px-4 text-sm hover:bg-ink/10 aria-[current=page]:font-bold"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </li>
  );
}

export function Header() {
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [sheet, setSheet] = useState(false);
  const [searching, setSearching] = useState(false);
  const { pathname, search } = useLocation();

  useEffect(() => {
    setOpenGroup(null);
    setSheet(false);
  }, [pathname, search]);

  return (
    <header className="relative z-30 border-b border-rule bg-ground text-on-ground">
      <div className="mx-auto flex min-h-16 max-w-page items-center justify-between gap-3 px-4 sm:px-6">
        <Link to="/" className="flex min-h-touch items-center font-serif text-lg font-bold">
          Arcana Mystica
        </Link>
        <div className="flex items-center gap-1">
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex">
              {NAV_GROUPS.map((group, i) => (
                <Disclosure
                  key={group.label}
                  group={group}
                  alignEnd={i >= 3}
                  open={openGroup === group.label}
                  setOpen={(open) =>
                    setOpenGroup((was) => (open ? group.label : was === group.label ? null : was))
                  }
                />
              ))}
            </ul>
          </nav>
          <button
            type="button"
            aria-label="Search cards and systems"
            onClick={() => setSearching(true)}
            className="flex min-h-touch min-w-touch items-center justify-center rounded-md"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="10.5" cy="10.5" r="6.5" />
              <path d="M15.5 15.5L21 21" />
            </svg>
          </button>
          <button
            type="button"
            aria-haspopup="dialog"
            aria-expanded={sheet}
            onClick={() => setSheet(true)}
            className="min-h-touch rounded-md border border-rule px-3 text-sm lg:hidden"
          >
            Menu
          </button>
        </div>
      </div>

      <Modal open={sheet} onClose={() => setSheet(false)} title="Menu" variant="sheet">
        <nav aria-label="Main">
          {NAV_GROUPS.map((group) => (
            <section key={group.label} className="border-b border-rule py-3 last:border-b-0">
              <h3 className="text-lg">{group.label}</h3>
              <ul className="mt-1 grid grid-cols-2 gap-x-3">
                {group.links.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      aria-current={current(link.to, pathname)}
                      onClick={() => setSheet(false)}
                      className="flex min-h-touch items-center py-1 text-sm leading-snug aria-[current=page]:font-bold aria-[current=page]:underline"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </nav>
      </Modal>
      <SearchDialog open={searching} onClose={() => setSearching(false)} />
    </header>
  );
}
