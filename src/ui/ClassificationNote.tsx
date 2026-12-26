import { getDefinition } from '../core/definitions.js';
import type { SystemId } from '../core/types.js';
import { CLASSIFICATION_LABELS } from './classification.js';

export function ClassificationNote({ systemId }: { systemId: SystemId }) {
  const { name, classifications, editorialNotes } = getDefinition(systemId);
  return (
    <section aria-label={`About ${name}`} className="panel max-w-reading p-4 text-sm">
      <p>
        <strong>Classification:</strong> {classifications.map((c) => CLASSIFICATION_LABELS[c].toLowerCase()).join(', ')}.
      </p>
      {editorialNotes.map((note) => (
        <p key={note} className="mt-2 text-muted">
          {note}
        </p>
      ))}
    </section>
  );
}
