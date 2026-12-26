/**
 * Turns an untrusted body into an InterpretRequest. Only known fields are copied, so a
 * client-supplied model, system prompt or token limit is dropped here.
 */
import { LIMITS } from '../src/core/limits.js';
import { isSpread } from '../src/core/spread.js';
import type {
  ChatTurn,
  InterpretationStyle,
  InterpretRequest,
  OracleResult,
  SystemId,
} from '../src/core/types.js';
import { engines } from './engines.js';

export class RequestError extends Error {}

const STYLES: readonly string[] = ['concise', 'detailed', 'reflective', 'practical', 'traditional'];

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

const fail = (reason: string): never => {
  throw new RequestError(reason);
};

function text(value: unknown, name: string, max: number): string {
  if (typeof value !== 'string') return fail(`${name} must be text`);
  if (value.length > max) return fail(`${name} is too long`);
  const trimmed = value.trim();
  return trimmed === '' ? fail(`${name} is empty`) : trimmed;
}

const optional = (value: unknown, name: string, max: number): string | undefined =>
  value === undefined || (typeof value === 'string' && value.trim() === '')
    ? undefined
    : text(value, name, max);

function result(value: unknown): OracleResult {
  if (!isRecord(value)) return fail('result must be an object');
  const { systemId } = value;
  if (typeof systemId !== 'string' || !Object.hasOwn(engines, systemId)) {
    return fail('unknown oracle system');
  }
  if (JSON.stringify(value).length > LIMITS.resultBytes) return fail('result is too large');
  // A custom spread carries the user's own words into the prompt, so bound them here.
  if (value.spread !== undefined && !isSpread(value.spread)) return fail('invalid spread');
  if (!engines[systemId as SystemId].validate(value)) return fail('invalid result');
  return value as unknown as OracleResult;
}

function history(value: unknown): ChatTurn[] {
  if (!Array.isArray(value) || value.length > LIMITS.historyTurns) return fail('invalid history');
  return value.map((turn: unknown) => {
    if (!isRecord(turn) || (turn.role !== 'user' && turn.role !== 'assistant')) {
      return fail('invalid history turn');
    }
    return { role: turn.role, content: text(turn.content, 'history turn', LIMITS.historyTurn) };
  });
}

export function parseRequest(body: unknown): InterpretRequest {
  if (!isRecord(body)) return fail('body must be a JSON object');
  switch (body.kind) {
    case 'reading': {
      if (typeof body.style !== 'string' || !STYLES.includes(body.style)) {
        return fail('unknown style');
      }
      const question = optional(body.question, 'question', LIMITS.question);
      return {
        kind: 'reading',
        result: result(body.result),
        style: body.style as InterpretationStyle,
        ...(question === undefined ? {} : { question }),
      };
    }
    case 'followup': {
      const question = optional(body.question, 'question', LIMITS.question);
      return {
        kind: 'followup',
        result: result(body.result),
        interpretation: text(body.interpretation, 'interpretation', LIMITS.interpretation),
        history: history(body.history),
        message: text(body.message, 'message', LIMITS.message),
        ...(question === undefined ? {} : { question }),
      };
    }
    case 'crossroads': {
      const { readings } = body;
      if (
        !Array.isArray(readings) ||
        readings.length < LIMITS.crossroadsMinReadings ||
        readings.length > LIMITS.crossroadsMaxReadings
      ) {
        return fail('crossroads takes two or three readings');
      }
      const parsed = readings.map((r: unknown) => {
        if (!isRecord(r)) return fail('invalid reading');
        const interpretation = optional(
          r.interpretation,
          'interpretation',
          LIMITS.crossroadsInterpretation,
        );
        return {
          result: result(r.result),
          ...(interpretation === undefined ? {} : { interpretation }),
        };
      });
      if (new Set(parsed.map((r) => r.result.systemId)).size !== parsed.length) {
        return fail('each crossroads reading needs a different system');
      }
      return {
        kind: 'crossroads',
        question: text(body.question, 'question', LIMITS.question),
        readings: parsed,
      };
    }
    default:
      return fail('unknown request kind');
  }
}
