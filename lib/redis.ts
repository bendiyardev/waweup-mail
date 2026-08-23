// Minimal Upstash Redis REST client (no SDK dependency).
// Supports both Vercel Marketplace (KV_*) and plain Upstash env names.

const REST_URL =
  process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const REST_TOKEN =
  process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;

export function redisAvailable(): boolean {
  return Boolean(REST_URL && REST_TOKEN);
}

type RedisResult<T> = { result: T } | { error: string };

export async function redisCommand<T>(cmd: (string | number)[]): Promise<T> {
  if (!REST_URL || !REST_TOKEN) {
    throw new Error("Redis is not configured");
  }
  const res = await fetch(REST_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${REST_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(cmd),
    cache: "no-store",
  });
  const json = (await res.json()) as RedisResult<T>;
  if (!res.ok || "error" in json) {
    throw new Error("error" in json ? json.error : `Redis HTTP ${res.status}`);
  }
  return json.result;
}

export async function redisPipeline(
  cmds: (string | number)[][]
): Promise<RedisResult<unknown>[]> {
  if (!REST_URL || !REST_TOKEN) {
    throw new Error("Redis is not configured");
  }
  const res = await fetch(`${REST_URL}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${REST_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(cmds),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Redis HTTP ${res.status}`);
  }
  return (await res.json()) as RedisResult<unknown>[];
}
