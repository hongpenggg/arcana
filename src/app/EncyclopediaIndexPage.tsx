import { Link } from 'react-router';
import { definitions } from '../core/definitions.js';
import { RoomShell } from '../ui/RoomShell.js';

export default function EncyclopediaIndexPage() {
  return (
    <RoomShell
      room="sanctuary"
      title="Encyclopedia"
      lede="Reference for every symbol: what it shows, how it has been read, and where that reading comes from."
    >
      <ul className="max-w-3xl border-t border-rule">
        {definitions.map((d) => (
          <li key={d.id} className="border-b border-rule">
            <Link to={`/encyclopedia/${d.id}`} className="group flex min-h-touch items-stretch gap-4 py-4">
              <span data-room={d.id} aria-hidden="true" className="w-3 shrink-0 rounded-sm border border-on-ground/30 bg-ground" />
              <span>
                <span className="block font-display text-xl group-hover:underline">
                  {d.name}: {d.encyclopediaName.replace(/^The /, 'the ')}
                </span>
                <span className="block text-on-ground-muted">{d.tagline}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <section aria-labelledby="atlas" className="mt-12 max-w-reading">
        <h2 id="atlas" className="text-2xl">
          Symbolism Atlas
        </h2>
        <p className="mt-2 text-on-ground-muted">Look up an image and see where it appears across the traditions.</p>
        <Link to="/atlas" className="text-link inline-flex min-h-touch items-center font-bold">
          Open the Atlas
        </Link>
      </section>
    </RoomShell>
  );
}
