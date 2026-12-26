import { useId } from 'react';

export const QUESTION_MAX = 500;

export interface QuestionFieldProps {
  value: string;
  onChange: (value: string) => void;
  suggestions?: string[];
}

export function QuestionField({ value, onChange, suggestions }: QuestionFieldProps) {
  const id = useId();
  return (
    <div className="panel w-full max-w-reading p-4">
      <label htmlFor={id} className="block font-bold">
        Your question or intention (optional)
      </label>
      <p id={`${id}-hint`} className="text-xs text-muted">
        You can draw without one. A plain, open question tends to be easier to reflect on.
      </p>
      <textarea
        id={id}
        className="field mt-2"
        rows={2}
        maxLength={QUESTION_MAX}
        aria-describedby={`${id}-hint ${id}-count`}
        value={value}
        onChange={(e) => onChange(e.target.value.slice(0, QUESTION_MAX))}
      />
      <p id={`${id}-count`} className="text-right text-xs text-muted">
        {value.length} of {QUESTION_MAX} characters
      </p>
      {suggestions && suggestions.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-2" aria-label="Suggested questions">
          {suggestions.map((s) => (
            <li key={s}>
              <button
                type="button"
                className="min-h-touch rounded-md border border-rule px-3 py-2 text-left text-sm hover:border-muted"
                onClick={() => onChange(s.slice(0, QUESTION_MAX))}
              >
                {s}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
