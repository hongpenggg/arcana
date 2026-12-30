import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createHandler } from '../server/handler.js';

const handle = createHandler();

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Vercel sets these itself, so a client cannot choose its own rate-limit key.
  const forwarded = req.headers['x-real-ip'] ?? req.headers['x-forwarded-for'];
  const ip = String(forwarded ?? req.socket?.remoteAddress ?? 'unknown')
    .split(',')[0]!
    .trim();

  const reply = await handle({
    method: req.method,
    headers: req.headers,
    body: () => req.body,
    ip,
  });
  for (const [name, value] of Object.entries(reply.headers)) res.setHeader(name, value);
  res.status(reply.status).json(reply.body);
}
