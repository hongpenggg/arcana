import { useEffect } from 'react';
import { definitions } from '../../core/definitions.js';
import type { SystemId } from '../../core/types.js';
import { loadRoomFonts } from '../../ui/fonts.js';

export const MAX_CHOSEN = 3;

/** Seven small thresholds, each painted as its own room. */
export function SystemPicker({ chosen, onChange }: { chosen: SystemId[]; onChange: (next: SystemId[]) => void }) {
  useEffect(() => definitions.forEach((d) => loadRoomFonts(d.id)), []);
  return (
    <fieldset aria-describedby="picker-hint">
      <legend className="font-bold">Choose two or three systems</legend>
      <p id="picker-hint" className="text-sm text-on-ground-muted">
        They are cast in the order you choose them. {chosen.length} of {MAX_CHOSEN} chosen.
      </p>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {definitions.map((d) => {
          const place = chosen.indexOf(d.id);
          const full = place < 0 && chosen.length >= MAX_CHOSEN;
          return (
            <label
              key={d.id}
              data-room={d.id}
              className={`room relative flex min-h-[7.5rem] cursor-pointer flex-col justify-between rounded-t-[2.5rem] rounded-b-md border-2 p-3 text-center focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[color:var(--on-ground)] ${
                place >= 0 ? 'border-gold shadow-[0_0_0_3px_#e3c27a]' : full ? 'border-dashed border-[color:var(--on-ground-muted)]' : 'border-transparent'
              } ${full ? 'cursor-not-allowed' : ''}`}
            >
              <input
                type="checkbox"
                className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
                checked={place >= 0}
                disabled={full}
                aria-label={d.name}
                onChange={() => onChange(place >= 0 ? chosen.filter((id) => id !== d.id) : [...chosen, d.id])}
              />
              <span className="pt-3 font-display text-lg leading-tight">{d.name}</span>
              <span className="text-[0.8125rem] leading-snug text-on-ground-muted">
                {place >= 0 ? (
                  <strong className="text-on-ground">Chosen, cast {['first', 'second', 'third'][place]}</strong>
                ) : full ? (
                  'Three are chosen. Untick one to pick this.'
                ) : (
                  d.readingType
                )}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
