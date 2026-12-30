/** Framework-free request handling, shared by the Vercel function and the Vite dev server. */
import { LIMITS } from '../src/core/limits.js';
import type { InterpretErrorCode, InterpretResponse } from '../src/core/types.js';
import { complete, UpstreamError, type Env } from './openrouter.js';
import { buildPrompt, type Prompt } from './prompts/index.js';
import { createRateLimiter, type RateLimiter } from './rateLimit.js';
import { parseRequest, RequestError } from './validate.js';

export interface IncomingRequest {
  method: string | undefined;
  headers: Record<string, string | string[] | undefined>;
  /** Parsed JSON, or the raw string. A thunk, because reading a bad body may throw. */
  body: () => unknown;
  ip: string;
}

export interface Reply {
  status: number;
  headers: Record<string, string>;
  body: InterpretResponse;
}

const ERRORS: Record<InterpretErrorCode, [status: number, message: string]> = {
  bad_request: [400, 'The request was not valid.'],
  too_large: [413, 'The request is too large.'],
  rate_limited: [429, 'Too many requests. Please wait and try again.'],
  not_configured: [503, 'AI interpretation is not configured.'],
  upstream_unavailable: [502, 'The interpretation service is unavailable.'],
  timeout: [504, 'The interpretation service took too long.'],
  forbidden: [403, 'Requests are only accepted from this site.'],
  method_not_allowed: [405, 'Use POST.'],
};

const BASE_HEADERS = { 'Cache-Control': 'no-store' };

function errorReply(code: InterpretErrorCode, retryAfter?: number): Reply {
  const [status, message] = ERRORS[code];
  return {
    status,
    headers: {
      ...BASE_HEADERS,
      ...(retryAfter === undefined ? {} : { 'Retry-After': String(retryAfter) }),
      ...(code === 'method_not_allowed' ? { Allow: 'POST' } : {}),
    },
    body: {
      error: { code, message, ...(retryAfter === undefined ? {} : { retryAfter }) },
    },
  };
}

const header = (request: IncomingRequest, name: string): string => {
  const value = request.headers[name];
  return (Array.isArray(value) ? value[0] : value) ?? '';
};

/**
 * Browsers send Origin with every POST. This stops other websites using the endpoint; it
 * does not stop a script that forges headers, which is what the rate limit is for.
 */
function sameOrigin(request: IncomingRequest): boolean {
  const host = header(request, 'host');
  try {
    return host !== '' && new URL(header(request, 'origin')).host === host;
  } catch {
    return false;
  }
}

export function createHandler({
  limiter = createRateLimiter(),
  env = () => process.env as Env,
}: { limiter?: RateLimiter; env?: () => Env } = {}) {
  return async function handle(request: IncomingRequest): Promise<Reply> {
    if (request.method !== 'POST') return errorReply('method_not_allowed');
    if (!sameOrigin(request)) return errorReply('forbidden');
    if (!header(request, 'content-type').toLowerCase().startsWith('application/json')) {
      return errorReply('bad_request');
    }
    if (Number(header(request, 'content-length')) > LIMITS.requestBytes) {
      return errorReply('too_large');
    }

    const wait = limiter.take(request.ip);
    if (wait > 0) return errorReply('rate_limited', wait);

    let prompt: Prompt;
    try {
      let body = request.body();
      const raw = typeof body === 'string' ? body : (JSON.stringify(body) ?? '');
      if (Buffer.byteLength(raw) > LIMITS.requestBytes) return errorReply('too_large');
      if (typeof body === 'string') body = JSON.parse(body);
      prompt = buildPrompt(parseRequest(body));
    } catch (error) {
      // Our own validation reasons are safe to log; they contain no user text.
      if (error instanceof RequestError) console.warn('interpret: rejected:', error.message);
      return errorReply('bad_request');
    }

    const settings = env();
    if (!settings.OPENROUTER_API_KEY) return errorReply('not_configured');

    try {
      const text = await complete(prompt, settings);
      return { status: 200, headers: { ...BASE_HEADERS }, body: { text } };
    } catch (error) {
      if (error instanceof UpstreamError) {
        console.error('interpret:', error.detail);
        return errorReply(error.code, error.retryAfter);
      }
      console.error('interpret: unexpected failure', error instanceof Error ? error.name : '');
      return errorReply('upstream_unavailable');
    }
  };
}
