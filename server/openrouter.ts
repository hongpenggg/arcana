/** The single upstream call. Upstream bodies are never passed on to the client. */
import type { InterpretErrorCode } from '../src/core/types.js';
import type { Prompt } from './prompts/index.js';

const ENDPOINT = 'https://openrouter.ai/api/v1/chat/completions';
export const UPSTREAM_TIMEOUT_MS = 50_000;
export const DEFAULT_MODEL = 'openrouter/free';

export class UpstreamError extends Error {
  constructor(
    readonly code: InterpretErrorCode,
    readonly detail: string,
    readonly retryAfter?: number,
  ) {
    super(detail);
  }
}

export type Env = Partial<
  Record<'OPENROUTER_API_KEY' | 'OPENROUTER_MODEL' | 'SITE_URL' | 'APP_NAME', string>
>;

interface Completion {
  error?: unknown;
  choices?: { message?: { content?: unknown }; error?: unknown; finish_reason?: string }[];
}

function statusError(response: Response): UpstreamError {
  const { status } = response;
  const detail = `upstream status ${status}`;
  if (status === 429) {
    const wait = Number(response.headers.get('retry-after'));
    return new UpstreamError('rate_limited', detail, Number.isFinite(wait) && wait > 0 ? wait : 60);
  }
  if (status === 401 || status === 403) return new UpstreamError('not_configured', detail);
  if (status === 408 || status === 504) return new UpstreamError('timeout', detail);
  return new UpstreamError('upstream_unavailable', detail);
}

export async function complete(prompt: Prompt, env: Env): Promise<string> {
  const signal = AbortSignal.timeout(UPSTREAM_TIMEOUT_MS);
  let data: Completion;
  try {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        ...(env.SITE_URL ? { 'HTTP-Referer': env.SITE_URL } : {}),
        'X-Title': env.APP_NAME || 'Arcana Mystica',
      },
      body: JSON.stringify({
        model: env.OPENROUTER_MODEL || DEFAULT_MODEL,
        messages: prompt.messages,
        max_tokens: prompt.maxTokens,
        temperature: 0.7,
        // Keep reasoning short so it does not eat the token budget, and never return it.
        reasoning: { effort: 'low', exclude: true },
      }),
      signal,
    });
    if (!response.ok) throw statusError(response);
    data = (await response.json()) as Completion;
  } catch (error) {
    if (error instanceof UpstreamError) throw error;
    if (signal.aborted) throw new UpstreamError('timeout', 'upstream timed out');
    throw new UpstreamError('upstream_unavailable', 'upstream request failed');
  }
  const choice = data?.choices?.[0];
  const content = choice?.message?.content;
  if (data?.error || choice?.error || typeof content !== 'string' || content.trim() === '') {
    throw new UpstreamError(
      'upstream_unavailable',
      `unusable completion (finish: ${String(choice?.finish_reason)})`,
    );
  }
  return content.trim();
}
