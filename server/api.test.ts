// @vitest-environment node
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { describe, expect, it } from 'vitest';
import handler from '../api/interpret.js';

function response() {
  const out = { status: 0, headers: {} as Record<string, string>, body: undefined as unknown };
  const res = {
    setHeader: (name: string, value: string) => {
      out.headers[name] = value;
    },
    status(code: number) {
      out.status = code;
      return res;
    },
    json(body: unknown) {
      out.body = body;
    },
  };
  return { out, res: res as unknown as VercelResponse };
}

describe('api/interpret', () => {
  it('writes the handler reply to the Vercel response', async () => {
    const { out, res } = response();
    await handler({ method: 'GET', headers: {}, socket: {} } as VercelRequest, res);
    expect(out.status).toBe(405);
    expect(out.headers['Cache-Control']).toBe('no-store');
    expect(out.body).toMatchObject({ error: { code: 'method_not_allowed' } });
  });
});
