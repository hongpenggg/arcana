import { afterEach, describe, expect, it, vi } from 'vitest';
import { fitRequest, interpret, InterpretError } from './interpretClient.js';
import { LIMITS } from './limits.js';
import type { InterpretRequest } from './types.js';

const request: InterpretRequest = {
  kind: 'reading',
  style: 'concise',
  result: { systemId: 'runes', method: 'one', reversalsEnabled: false, runes: [{ runeId: 'fehu', reversed: false }] },
};

const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const failure = (code: string, status: number, retryAfter?: number) =>
  reply({ error: { code, message: 'x', retryAfter } }, status);

function mockFetch(...replies: (Response | Error | DOMException)[]) {
  const fn = vi.fn(async () => {
    const next = replies.shift() ?? new Error('unexpected call');
    if (!(next instanceof Response)) throw next;
    return next;
  });
  vi.stubGlobal('fetch', fn);
  return fn;
}

afterEach(() => vi.unstubAllGlobals());

const fast = { retryDelayMs: 0 };

describe('interpret', () => {
  it('posts the request and returns the text', async () => {
    const fetch = mockFetch(reply({ text: 'A reading.' }));
    await expect(interpret(request)).resolves.toBe('A reading.');
    const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('/api/interpret');
    expect(JSON.parse(init.body as string)).toEqual(request);
  });

  it('retries once after a network failure', async () => {
    const fetch = mockFetch(new TypeError('failed'), reply({ text: 'ok' }));
    await expect(interpret(request, fast)).resolves.toBe('ok');
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('gives up after one retry', async () => {
    const fetch = mockFetch(failure('upstream_unavailable', 502), failure('upstream_unavailable', 502));
    await expect(interpret(request, fast)).rejects.toMatchObject({ code: 'upstream_unavailable' });
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it.each([
    ['rate_limited', 429],
    ['not_configured', 503],
    ['bad_request', 400],
    ['timeout', 504],
  ])('does not retry %s', async (code, status) => {
    const fetch = mockFetch(failure(code, status, 30));
    const error = await interpret(request, fast).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(InterpretError);
    expect(error).toMatchObject({ code, retryAfter: 30 });
    expect((error as Error).message.length).toBeGreaterThan(20);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('treats a non-JSON platform error sensibly', async () => {
    mockFetch(new Response('<html>', { status: 413 }));
    await expect(interpret(request, fast)).rejects.toMatchObject({ code: 'too_large' });
  });

  it('passes a cancellation through without retrying', async () => {
    const controller = new AbortController();
    controller.abort();
    const fetch = mockFetch(new DOMException('aborted', 'AbortError'));
    await expect(
      interpret(request, { ...fast, signal: controller.signal }),
    ).rejects.toMatchObject({ name: 'AbortError' });
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});

describe('fitRequest', () => {
  it('keeps only recent turns and stays within the body limit', () => {
    const fitted = fitRequest({
      kind: 'followup',
      result: request.result,
      interpretation: 'i'.repeat(20_000),
      message: 'why?',
      history: Array.from({ length: 30 }, (_, n) => ({
        role: n % 2 ? ('assistant' as const) : ('user' as const),
        content: `${n}:${'é'.repeat(5000)}`,
      })),
    });
    if (fitted.kind !== 'followup') throw new Error('kind changed');
    expect(fitted.interpretation).toHaveLength(LIMITS.interpretation);
    expect(fitted.history.length).toBeLessThanOrEqual(LIMITS.historyTurns);
    expect(fitted.history.at(-1)!.content.startsWith('29:')).toBe(true);
    expect(new TextEncoder().encode(JSON.stringify(fitted)).length).toBeLessThanOrEqual(
      LIMITS.requestBytes,
    );
  });
});
