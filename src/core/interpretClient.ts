/** Browser client for /api/interpret. */
import { LIMITS } from './limits.js';
import type {
  ChatTurn,
  InterpretErrorCode,
  InterpretRequest,
  InterpretResponse,
} from './types.js';

export type InterpretFailureCode = InterpretErrorCode | 'network';

const MESSAGES: Record<InterpretFailureCode, string> = {
  bad_request: 'This reading could not be sent for interpretation. Reload the page and try again.',
  too_large: 'There is too much text to send. Shorten your message and try again.',
  rate_limited: 'There have been a lot of interpretation requests. Wait a moment, then try again.',
  not_configured: 'AI interpretation is not set up on this site. The meanings shown here are complete without it.',
  upstream_unavailable: 'The interpretation service is not answering just now. Your reading is safe; try again shortly.',
  timeout: 'The interpretation took too long. Try again, or choose the concise style.',
  forbidden: 'This request was refused. Interpretations only work from the site itself.',
  method_not_allowed: 'This request was refused. Reload the page and try again.',
  network: 'You appear to be offline. Check your connection and try again.',
};

export class InterpretError extends Error {
  readonly code: InterpretFailureCode;
  /** Seconds to wait, when the server says. */
  readonly retryAfter?: number;

  constructor(code: InterpretFailureCode, retryAfter?: number) {
    super(MESSAGES[code]);
    this.name = 'InterpretError';
    this.code = code;
    if (retryAfter !== undefined) this.retryAfter = retryAfter;
  }

  /** Worth offering a retry button. */
  get retryable(): boolean {
    return ['rate_limited', 'upstream_unavailable', 'timeout', 'network'].includes(this.code);
  }
}

export interface InterpretOptions {
  signal?: AbortSignal;
  /** Milliseconds before giving up. */
  timeoutMs?: number;
  /** Pause before the single retry. */
  retryDelayMs?: number;
}

const clip = (text: string, max: number): string => (text.length > max ? text.slice(0, max) : text);

/** Trim long histories and interpretations so a long conversation never exceeds the limits. */
export function fitRequest(request: InterpretRequest): InterpretRequest {
  if (request.kind === 'followup') {
    let history: ChatTurn[] = request.history
      .slice(-LIMITS.historyTurns)
      .map((t) => ({ role: t.role, content: clip(t.content, LIMITS.historyTurn) }));
    const fitted = {
      ...request,
      interpretation: clip(request.interpretation, LIMITS.interpretation),
      history,
    };
    // Leave headroom for multi-byte characters and JSON escaping.
    while (history.length > 0 && byteLength(fitted) > LIMITS.requestBytes) {
      history = history.slice(1);
      fitted.history = history;
    }
    return fitted;
  }
  if (request.kind === 'crossroads') {
    return {
      ...request,
      readings: request.readings.map((r) =>
        r.interpretation === undefined
          ? r
          : { ...r, interpretation: clip(r.interpretation, LIMITS.crossroadsInterpretation) },
      ),
    };
  }
  return request;
}

const byteLength = (value: unknown): number =>
  new TextEncoder().encode(JSON.stringify(value)).length;

async function attempt(
  body: string,
  { signal, timeoutMs = 65_000 }: InterpretOptions,
): Promise<string> {
  const timeout = AbortSignal.timeout(timeoutMs);
  let response: Response;
  let data: InterpretResponse | null = null;
  try {
    response = await fetch('/api/interpret', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    });
    data = (await response.json().catch(() => null)) as InterpretResponse | null;
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new InterpretError(timeout.aborted ? 'timeout' : 'network');
  }
  if (response.ok && data && 'text' in data && typeof data.text === 'string' && data.text) {
    return data.text;
  }
  if (data && 'error' in data && data.error.code in MESSAGES) {
    throw new InterpretError(data.error.code, data.error.retryAfter);
  }
  if (response.status === 504) throw new InterpretError('timeout');
  throw new InterpretError(response.status === 413 ? 'too_large' : 'upstream_unavailable');
}

/**
 * Returns the interpretation text. Throws InterpretError, or the abort error if the caller
 * cancelled. Retries once, only for a dropped connection or an unavailable upstream.
 */
export async function interpret(
  request: InterpretRequest,
  options: InterpretOptions = {},
): Promise<string> {
  const body = JSON.stringify(fitRequest(request));
  try {
    return await attempt(body, options);
  } catch (error) {
    const transient =
      error instanceof InterpretError &&
      (error.code === 'network' || error.code === 'upstream_unavailable');
    if (!transient) throw error;
    await new Promise((resolve) => setTimeout(resolve, options.retryDelayMs ?? 1200));
    options.signal?.throwIfAborted();
    return attempt(body, options);
  }
}
