// Client-side DoH access. Queries go through this tool's own API route so the
// tool works even on networks that block public DoH resolver endpoints.

export type DohAnswer = {
  name: string;
  type: number;
  TTL: number;
  data: string;
};

export type DohResponse = {
  Status: number;
  AD?: boolean;
  Answer?: DohAnswer[];
  Authority?: DohAnswer[];
};

export const RECORD_TYPES = [
  "A",
  "AAAA",
  "CNAME",
  "MX",
  "TXT",
  "NS",
  "SOA",
  "CAA",
] as const;

export type RecordType = (typeof RECORD_TYPES)[number];

export const TYPE_IDS: Record<string, number> = {
  A: 1,
  NS: 2,
  CNAME: 5,
  SOA: 6,
  PTR: 12,
  MX: 15,
  TXT: 16,
  AAAA: 28,
  DS: 43,
  DNSKEY: 48,
  CAA: 257,
};

export const STATUS_NAMES: Record<number, string> = {
  0: "NOERROR",
  1: "FORMERR",
  2: "SERVFAIL",
  3: "NXDOMAIN",
  4: "NOTIMP",
  5: "REFUSED",
};

export async function dohResolve(
  name: string,
  type: string,
  opts: { do?: boolean; cd?: boolean } = {}
): Promise<DohResponse> {
  const params = new URLSearchParams({ name, type });
  if (opts.do) params.set("do", "1");
  if (opts.cd) params.set("cd", "1");
  const res = await fetch(`/api/resolve?${params.toString()}`, {
    signal: AbortSignal.timeout(12000),
    cache: "no-store",
  });
  if (res.status === 429) throw new Error("rate_limited");
  if (!res.ok) throw new Error(`resolve HTTP ${res.status}`);
  return (await res.json()) as DohResponse;
}

/**
 * Normalize free-form user input (may include scheme, path, trailing dot,
 * uppercase, unicode) into a queryable hostname. Throws on invalid input.
 */
export function normalizeDomain(input: string): string {
  let raw = input.trim().toLowerCase();
  if (raw.length === 0) throw new Error("empty");
  raw = raw.replace(/^[a-z][a-z0-9+.-]*:\/\//, ""); // strip scheme
  raw = raw.split(/[/?#]/)[0]; // strip path
  raw = raw.replace(/^.*@/, ""); // strip userinfo
  raw = raw.replace(/:\d+$/, ""); // strip port
  raw = raw.replace(/\.$/, ""); // strip trailing dot
  let hostname: string;
  try {
    hostname = new URL(`http://${raw}`).hostname; // punycode + validation
  } catch {
    throw new Error("invalid");
  }
  hostname = hostname.replace(/\.$/, "");
  if (
    !/^([a-z0-9_]([a-z0-9_-]*[a-z0-9_])?\.)+[a-z][a-z0-9-]*[a-z0-9]$/.test(
      hostname
    )
  ) {
    throw new Error("invalid");
  }
  if (hostname.length > 253) throw new Error("invalid");
  return hostname;
}
