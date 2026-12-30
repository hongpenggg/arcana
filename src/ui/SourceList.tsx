import { getSource } from '../core/sources.js';
import type { SourceRecord } from '../core/types.js';

/** Says plainly how far each source was checked, so a catalogue entry never reads as research. */
const BASIS: Record<SourceRecord['basis'], { lead?: string; said: string }> = {
  opened: { lead: 'Used for', said: 'Read for this app.' },
  summary: { lead: 'Relevant to', said: 'Known here from a catalogue record or a summary, not read directly.' },
  background: { lead: 'Further reading on', said: 'Not consulted for this app.' },
  own: { said: 'Written for this app.' },
};

export function SourceList({ ids }: { ids: string[] }) {
  const records = ids.map(getSource).filter((s) => s !== undefined);
  if (records.length === 0) return null;
  return (
    <ul className="max-w-reading space-y-3 text-sm [overflow-wrap:anywhere]">
      {records.map((s) => {
        const { lead, said } = BASIS[s.basis];
        return (
          <li key={s.id}>
            <p>
              {s.author}, {s.url ? (
                <a className="text-link font-bold" href={s.url} target="_blank" rel="noreferrer noopener">
                  {s.title}
                </a>
              ) : (
                <cite>{s.title}</cite>
              )}
              {s.year ? ` (${s.year})` : ''}.
            </p>
            <p className="opacity-90">{lead ? `${lead}: ${s.supports}` : s.supports}</p>
            <p className="opacity-90">{said}</p>
            {s.notes && <p className="opacity-90">Note: {s.notes}</p>}
            {s.licence && <p className="opacity-90">Licence: {s.licence}</p>}
            {s.accessed && <p className="opacity-90">Checked {s.accessed}.</p>}
          </li>
        );
      })}
    </ul>
  );
}
