import { useId } from 'react';

export interface SegmentedControlProps<T extends string> {
  label: string;
  options: { value: T; label: string; disabled?: boolean }[];
  value: T;
  onChange: (value: T) => void;
  hideLabel?: boolean;
}

/** A radio group drawn as joined choices; wraps on narrow screens. */
export function SegmentedControl<T extends string>({ label, options, value, onChange, hideLabel }: SegmentedControlProps<T>) {
  const name = useId();
  return (
    <fieldset className="min-w-0">
      <legend className={hideLabel ? 'sr-only' : 'mb-1 font-bold'}>{label}</legend>
      <div className="flex flex-wrap gap-1.5">
        {options.map((o) => (
          <label key={o.value} className="relative">
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={o.value === value}
              disabled={o.disabled}
              onChange={() => onChange(o.value)}
              className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
            <span className="pointer-events-none flex min-h-touch items-center rounded-md border border-rule bg-surface px-4 text-sm text-ink peer-checked:border-accent peer-checked:bg-accent peer-checked:font-bold peer-checked:text-accent-ink peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[color:var(--ink)] peer-disabled:opacity-60">
              {o.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
