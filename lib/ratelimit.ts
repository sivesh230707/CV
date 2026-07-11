import "server-only";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { services } from "@/lib/env";

/**
 * Sliding-window rate limiter for AI endpoints. Upstash Redis when
 * configured; otherwise a per-instance in-memory window (fine for dev).
 */

const LIMIT = 20; // requests
const WINDOW_MS = 60_000; // per minute

let upstash: Ratelimit | null = null;

function upstashLimiter(): Ratelimit | null {
  if (!services.upstash) return null;
  if (!upstash) {
    upstash = new Ratelimit({
      redis: Redis.fromEnv(),
      limiter: Ratelimit.slidingWindow(LIMIT, "1 m"),
      prefix: "cvforge:ai",
    });
  }
  return upstash;
}

const g = globalThis as unknown as {
  __cvforgeRates?: Map<string, number[]>;
};

export async function checkRateLimit(
  key: string
): Promise<{ ok: boolean; remaining: number }> {
  const limiter = upstashLimiter();
  if (limiter) {
    const { success, remaining } = await limiter.limit(key);
    return { ok: success, remaining };
  }
  if (!g.__cvforgeRates) g.__cvforgeRates = new Map();
  const now = Date.now();
  const hits = (g.__cvforgeRates.get(key) ?? []).filter(
    (t) => now - t < WINDOW_MS
  );
  if (hits.length >= LIMIT) {
    g.__cvforgeRates.set(key, hits);
    return { ok: false, remaining: 0 };
  }
  hits.push(now);
  g.__cvforgeRates.set(key, hits);
  return { ok: true, remaining: LIMIT - hits.length };
}
