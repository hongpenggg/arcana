import { getSource } from '../core/sources.js';

export function SourceList({ ids }: { ids: string[] }) {
  const records = ids.map(getSource).filter((s) => s !== undefined);
  if (records.length === 0) return null;
  return (
    <ul className="max-w-reading space-y-3 text-sm [overflow-wrap:anywhere]">
      {records.map((s) => (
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
          <p className="opacity-90">Used for: {s.supports}</p>
          {s.notes && <p className="opacity-90">Note: {s.notes}</p>}
          {s.licence && <p className="opacity-90">Licence: {s.licence}</p>}
          {s.accessed && <p className="opacity-90">Checked {s.accessed}.</p>}
        </li>
      ))}
    </ul>
  );
}
