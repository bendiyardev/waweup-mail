import { redisAvailable, redisPipeline } from "@/lib/redis";

export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) {
    const first = fwd.split(",")[0]?.trim();
    if (first) return first;
  }
  return req.headers.get("x-real-ip") ?? "unknown";
}

export type RateLimitResult = {
  ok: boolean;
  remaining: number;
  retryAfterSec: number;
};

/**
 * Fixed-window rate limit backed by shared Upstash Redis.
 * Fails open when Redis is not configured so the tool stays usable.
 */
export async function rateLimit(
  bucket: string,
  id: string,
  limit: number,
  windowSec: number
): Promise<RateLimitResult> {
  if (!redisAvailable()) {
    return { ok: true, remaining: limit, retryAfterSec: 0 };
  }
  const windowStart = Math.floor(Date.now() / 1000 / windowSec);
  const key = `ratelimit:${bucket}:${id}:${windowStart}`;
  try {
    const results = await redisPipeline([
      ["INCR", key],
      ["EXPIRE", key, windowSec],
    ]);
    const first = results[0];
    const count =
      first && "result" in first && typeof first.result === "number"
        ? first.result
        : 1;
    const remaining = Math.max(0, limit - count);
    return {
      ok: count <= limit,
      remaining,
      retryAfterSec: count <= limit ? 0 : windowSec,
    };
  } catch {
    // Redis hiccup should not take the tool down.
    return { ok: true, remaining: limit, retryAfterSec: 0 };
  }
}

export function rateLimitResponse(result: RateLimitResult): Response {
  return Response.json(
    { error: "rate_limited", retryAfterSec: result.retryAfterSec },
    {
      status: 429,
      headers: { "Retry-After": String(result.retryAfterSec) },
    }
  );
}
