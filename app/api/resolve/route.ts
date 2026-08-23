import { normalizeDomain } from "@/lib/doh";
import { resolveUpstream } from "@/lib/doh-server";
import { clientIp, rateLimit, rateLimitResponse } from "@/lib/rate-limit";
import { redisAvailable, redisCommand } from "@/lib/redis";

const ALLOWED_TYPES = new Set(["MX", "TXT"]);

export async function GET(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const rawName = url.searchParams.get("name") ?? "";
  const type = (url.searchParams.get("type") ?? "A").toUpperCase();
  const doBit = url.searchParams.get("do") === "1";
  const cdBit = url.searchParams.get("cd") === "1";

  if (!ALLOWED_TYPES.has(type)) {
    return Response.json({ error: "bad_type" }, { status: 400 });
  }
  let name: string;
  try {
    name = normalizeDomain(rawName);
  } catch {
    return Response.json({ error: "bad_name" }, { status: 400 });
  }

  const limit = await rateLimit("mail", clientIp(req), 30, 60);
  if (!limit.ok) return rateLimitResponse(limit);

  const cacheKey = `mail:cache:${name}:${type}:${doBit ? 1 : 0}${cdBit ? 1 : 0}`;
  if (redisAvailable()) {
    try {
      const cached = await redisCommand<string | null>(["GET", cacheKey]);
      if (cached) {
        return new Response(cached, {
          headers: {
            "Content-Type": "application/json",
            "X-Cache": "hit",
          },
        });
      }
    } catch {
      // cache miss on error
    }
  }

  try {
    const result = await resolveUpstream(name, type, { do: doBit, cd: cdBit });
    const body = JSON.stringify(result);
    if (redisAvailable()) {
      try {
        await redisCommand(["SET", cacheKey, body, "EX", 45]);
      } catch {
        // ignore cache write failures
      }
    }
    return new Response(body, {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, s-maxage=30, max-age=0",
      },
    });
  } catch {
    return Response.json({ error: "upstream_failed" }, { status: 502 });
  }
}
