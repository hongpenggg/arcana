/** Engine summaries for saved results, loaded once per oracle. */
import { useEffect, useState } from 'react';
import type { GrimoireEntry, OracleResult, ResultSummary } from '../../core/types.js';
import { loadEngineFor } from '../../registry.js';

async function summarise(result: OracleResult): Promise<ResultSummary | undefined> {
  try {
    return (await loadEngineFor(result.systemId)).summarise(result);
  } catch {
    // An oracle that will not load, or an old result it cannot read, only loses its caption.
    return undefined;
  }
}

export async function summariseEntries(
  entries: GrimoireEntry[],
): Promise<Map<string, (ResultSummary | undefined)[]>> {
  const pairs = await Promise.all(
    entries.map(async (e) => {
      const results = e.kind === 'reading' ? [e.result] : e.readings.map((r) => r.result);
      return [e.id, await Promise.all(results.map(summarise))] as const;
    }),
  );
  return new Map(pairs);
}

export function useSummaries(entries: GrimoireEntry[] | undefined) {
  const [map, setMap] = useState<Map<string, (ResultSummary | undefined)[]>>(() => new Map());
  useEffect(() => {
    if (!entries) return;
    let live = true;
    void summariseEntries(entries).then((m) => live && setMap(m));
    return () => {
      live = false;
    };
  }, [entries]);
  return map;
}
