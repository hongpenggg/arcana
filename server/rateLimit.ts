/**
 * Sliding-window limit per client key, held in memory.
 *
 * Limitation: each serverless instance counts on its own and forgets on cold start, so this
 * slows a single noisy client but is not a global limit. A shared store (for example a
 * Redis service) would be needed for that. Set a spending limit on the OpenRouter key too.
 */
export interface RateLimiter {
  /** Records a hit. Returns 0 when allowed, otherwise the seconds to wait. */
  take(key: string): number;
  size(): number;
}

export function createRateLimiter({
  limit = 20,
  windowMs = 5 * 60_000,
  maxKeys = 5000,
  now = Date.now,
}: { limit?: number; windowMs?: number; maxKeys?: number; now?: () => number } = {}): RateLimiter {
  const hits = new Map<string, number[]>();
  return {
    take(key) {
      const time = now();
      const recent = (hits.get(key) ?? []).filter((t) => t > time - windowMs);
      const allowed = recent.length < limit;
      if (allowed) recent.push(time);
      // Re-inserting keeps the map ordered by last use, so the eviction below drops the stalest.
      hits.delete(key);
      hits.set(key, recent);
      while (hits.size > maxKeys) hits.delete(hits.keys().next().value as string);
      return allowed ? 0 : Math.max(1, Math.ceil(((recent[0] as number) + windowMs - time) / 1000));
    },
    size: () => hits.size,
  };
}
