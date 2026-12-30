import type { SystemId } from '../../core/types.js';
import { getDefinition } from '../../core/definitions.js';
import { CLASSIFICATION_LABELS } from '../../ui/classification.js';
import { HOW_IT_ANSWERS } from './copy.js';

/** A comparison written from the definitions, available with or without the AI. */
export function Differences({ systems }: { systems: SystemId[] }) {
  return (
    <section aria-labelledby="differences" className="mt-12">
      <h2 id="differences" className="text-2xl">
        How these systems approach a question
      </h2>
      <p className="mt-2 max-w-reading text-on-ground-muted">
        They were made at different times for different purposes, and each drew on its own separate chance. If two of them
        seem to agree, that proves nothing about your question. Use a likeness or a clash as a prompt to think, not as
        evidence.
      </p>
      <ul className="mt-4 divide-y divide-rule border-y border-rule">
        {systems.map((id) => {
          const d = getDefinition(id);
          return (
            <li key={id} className="grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[10rem_1fr]">
              <h3 className="text-lg">{d.name}</h3>
              <div className="max-w-reading">
                <p>{HOW_IT_ANSWERS[id]}</p>
                <p className="mt-1 text-sm text-on-ground-muted">{d.mechanics}</p>
                <p className="mt-1 text-sm text-on-ground-muted">
                  {d.classifications.map((c) => CLASSIFICATION_LABELS[c]).join(', ')}. {d.period}.
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
