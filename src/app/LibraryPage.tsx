import { Link } from 'react-router';
import { definitions } from '../core/definitions.js';
import { buttonClass } from '../ui/Button.js';
import { CLASSIFICATION_LABELS } from '../ui/classification.js';
import { RoomShell } from '../ui/RoomShell.js';
import { DoorObject } from './home/DoorObjects.js';

export default function LibraryPage() {
  return (
    <RoomShell
      room="sanctuary"
      title="Oracle Library"
      lede="Seven independent traditions. Choose by what you want to handle, or read where each comes from first."
    >
      <ul className="max-w-4xl space-y-4">
        {definitions.map((d) => (
          <li key={d.id} className="panel grid overflow-hidden sm:grid-cols-[12rem_1fr]">
            <div data-room={d.id} className="flex h-44 items-center justify-center bg-ground p-4 sm:h-auto">
              <div className="h-36 w-24">
                <DoorObject system={d.id} />
              </div>
            </div>
            <div className="p-5 sm:p-6">
              <h2 className="text-2xl">
                {d.name}
                {d.nativeName && (
                  <span lang={d.nativeLang} dir="auto" className="ml-3 text-lg text-muted">
                    {d.nativeName}
                  </span>
                )}
              </h2>
              <p className="mt-2 max-w-reading">{d.description}</p>
              <dl className="mt-3 grid max-w-reading gap-x-4 gap-y-1 text-sm sm:grid-cols-[7rem_1fr]">
                <dt className="font-bold">From</dt>
                <dd className="text-muted">{d.origin}</dd>
                <dt className="font-bold">Period</dt>
                <dd className="text-muted">{d.period}</dd>
                <dt className="font-bold">You handle</dt>
                <dd className="text-muted">{d.readingType}</dd>
                <dt className="font-bold">Kind</dt>
                <dd className="text-muted">
                  {d.classifications.map((c) => CLASSIFICATION_LABELS[c].toLowerCase()).join(', ')}
                </dd>
              </dl>
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                <Link to={`/oracles/${d.id}`} className={buttonClass('primary')}>
                  Open {d.name}
                </Link>
                <Link to={`/encyclopedia/${d.id}`} className="text-link inline-flex min-h-touch items-center">
                  Browse its encyclopedia
                </Link>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <section aria-labelledby="crossroads" className="mt-12 max-w-reading">
        <h2 id="crossroads" className="text-2xl">
          Crossroads
        </h2>
        <p className="mt-2 text-on-ground-muted">
          Put one question to several traditions and compare what each says, without blending them into one answer.
        </p>
        <Link to="/crossroads" className={`${buttonClass('quiet')} mt-4`}>
          Go to Crossroads
        </Link>
      </section>
    </RoomShell>
  );
}
