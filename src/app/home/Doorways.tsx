import { Link } from 'react-router';
import { definitions } from '../../core/definitions.js';
import { DoorObject } from './DoorObjects.js';

/**
 * Seven doors, one per tradition. Wide screens: tall arches that widen on hover or focus.
 * Narrow screens: stacked bands with everything visible.
 */
export function Doorways() {
  return (
    <ul aria-label="The seven oracles" className="flex flex-col gap-1 lg:h-[30rem] lg:flex-row lg:gap-2">
      {definitions.map((d) => (
        <li
          key={d.id}
          data-room={d.id}
          className="group relative flex min-w-0 gap-4 overflow-hidden rounded-md border border-on-ground/25 bg-ground p-4 text-on-ground transition-[flex-grow] duration-500 ease-out focus-within:border-on-ground lg:flex-1 lg:basis-0 lg:flex-col lg:items-center lg:rounded-b-none lg:rounded-t-[10rem] lg:p-0 lg:hover:grow-[2.3] lg:focus-within:grow-[2.3]"
        >
          <span aria-hidden="true" className="pointer-events-none absolute inset-[6px] hidden rounded-t-[10rem] border border-on-ground/20 lg:block" />
          <div className="h-32 w-[5.5rem] shrink-0 self-center lg:mt-16 lg:h-44 lg:w-full lg:max-w-[7.5rem] lg:px-2">
            <DoorObject system={d.id} />
          </div>
          <div className="min-w-0 flex-1 lg:flex lg:w-full lg:flex-col lg:items-center lg:px-4 lg:pt-5 lg:text-center">
            <h2 className="font-serif text-xl lg:text-[0.9375rem] lg:tracking-tight xl:text-lg">{d.name}</h2>
            {d.nativeName && (
              <p lang={d.nativeLang} dir="auto" className="text-sm text-on-ground-muted">
                {d.nativeName}
              </p>
            )}
            <div className="mt-1 lg:absolute lg:inset-x-5 lg:bottom-4 lg:mt-0 lg:opacity-0 lg:transition-opacity lg:duration-300 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:group-hover:delay-200">
              <dl className="text-sm leading-snug">
                <dt className="sr-only">Origin</dt>
                <dd className="text-on-ground-muted">{d.origin}</dd>
                <dt className="sr-only">Reading type</dt>
                <dd className="mt-1">{d.readingType}</dd>
              </dl>
              <Link
                to={`/oracles/${d.id}`}
                className="text-link mt-1 inline-flex min-h-touch items-center font-bold after:absolute after:inset-0"
              >
                Begin<span className="sr-only"> a {d.name} reading</span>
              </Link>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
