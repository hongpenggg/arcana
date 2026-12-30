// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createRateLimiter } from './rateLimit.js';

describe('rate limiter', () => {
  it('slides the window', () => {
    let time = 0;
    const limiter = createRateLimiter({ limit: 2, windowMs: 10_000, now: () => time });
    expect(limiter.take('a')).toBe(0);
    time = 4000;
    expect(limiter.take('a')).toBe(0);
    expect(limiter.take('a')).toBe(6);
    time = 10_001;
    expect(limiter.take('a')).toBe(0);
    expect(limiter.take('a')).toBe(4);
  });

  it('bounds the number of keys, dropping the stalest', () => {
    const limiter = createRateLimiter({ limit: 1, maxKeys: 2, now: () => 0 });
    limiter.take('a');
    limiter.take('b');
    limiter.take('a');
    limiter.take('c');
    expect(limiter.size()).toBe(2);
    expect(limiter.take('a')).toBeGreaterThan(0);
    expect(limiter.take('b')).toBe(0);
  });
});
