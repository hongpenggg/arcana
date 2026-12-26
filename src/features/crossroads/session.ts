/** Pure Crossroads logic: casting each system on its own seed, and building the two requests. */
import { LIMITS } from '../../core/limits.js';
import { createSeed, rngFromSeed } from '../../core/random.js';
import type { CrossroadsSession, InterpretRequest, OracleResult, SystemId } from '../../core/types.js';
import { loadEngineFor } from '../../registry.js';

export interface Cast {
  systemId: SystemId;
  seed: string;
  result: OracleResult;
}

export async function castFor(systemId: SystemId, seed: string = createSeed()): Promise<Cast> {
  const engine = await loadEngineFor(systemId);
  const result: unknown = engine.generate(engine.defaultOptions(), rngFromSeed(seed));
  if (!engine.validate(result)) throw new Error(`The ${systemId} engine produced a result it cannot read.`);
  return { systemId, seed, result };
}

const bytes = (value: unknown): number => new TextEncoder().encode(JSON.stringify(value)).length;

/** The comparison request, with interpretations shortened until the body fits the server's limit. */
export function synthesisRequest(
  question: string,
  casts: Cast[],
  interpretations: Partial<Record<SystemId, string>>,
): InterpretRequest {
  let max: number = LIMITS.crossroadsInterpretation;
  const build = (): InterpretRequest => ({
    kind: 'crossroads',
    question,
    readings: casts.map((c) => {
      const text = interpretations[c.systemId]?.slice(0, max);
      return text ? { result: c.result, interpretation: text } : { result: c.result };
    }),
  });
  let request = build();
  while (bytes(request) > LIMITS.requestBytes && max > 0) {
    max = Math.floor(max * 0.75);
    request = build();
  }
  return request;
}

export function savedReadings(
  casts: Cast[],
  interpretations: Partial<Record<SystemId, string>>,
): CrossroadsSession['readings'] {
  return casts.map((c) => {
    const interpretation = interpretations[c.systemId];
    return interpretation ? { ...c, interpretation } : { ...c };
  });
}
