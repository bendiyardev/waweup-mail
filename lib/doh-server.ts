// Server-side DNS-over-HTTPS resolution against reputable public resolvers.
// Runs in Route Handlers so the tool works even when the visitor's network
// blocks public DoH endpoints.

import type { DohResponse } from "@/lib/doh";

export async function resolveUpstream(
  name: string,
  type: string,
  opts: { do?: boolean; cd?: boolean } = {}
): Promise<DohResponse> {
  const params = `name=${encodeURIComponent(name)}&type=${encodeURIComponent(type)}${opts.do ? "&do=1" : ""}${opts.cd ? "&cd=1" : ""}`;
  try {
    const res = await fetch(`https://dns.google/resolve?${params}`, {
      signal: AbortSignal.timeout(6000),
      cache: "no-store",
    });
    if (res.ok) return (await res.json()) as DohResponse;
  } catch {
    // fall through to Cloudflare
  }
  const res = await fetch(`https://cloudflare-dns.com/dns-query?${params}`, {
    headers: { Accept: "application/dns-json" },
    signal: AbortSignal.timeout(6000),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`DoH HTTP ${res.status}`);
  return (await res.json()) as DohResponse;
}
