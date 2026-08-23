// Evaluation logic for email-related DNS records (MX, SPF, DMARC, DKIM).
// Pure functions over already-fetched DNS answers — fully unit-testable.

export type CheckStatus = "pass" | "warning" | "error" | "not_tested" | "info";

/** Google/Cloudflare DoH return TXT data quoted and possibly chunked:
 *  "\"part1\" \"part2\"" → "part1part2" */
export function unquoteTxt(data: string): string {
  const chunks = data.match(/"((?:[^"\\]|\\.)*)"/g);
  if (!chunks) return data.trim();
  return chunks
    .map((c) => c.slice(1, -1).replace(/\\(.)/g, "$1"))
    .join("");
}

// ---------------------------------------------------------------------------
// MX
// ---------------------------------------------------------------------------

export type MxHost = { pref: number; host: string };

export type MxResult = {
  status: CheckStatus;
  hosts: MxHost[];
  issues: string[];
};

export function evaluateMx(answerData: string[]): MxResult {
  const hosts: MxHost[] = [];
  for (const data of answerData) {
    const m = /^(\d+)\s+(.+?)\.?$/.exec(data.trim());
    if (m) hosts.push({ pref: Number(m[1]), host: m[2] });
  }
  hosts.sort((a, b) => a.pref - b.pref);
  if (hosts.length === 0) {
    return { status: "error", hosts, issues: ["mx_none"] };
  }
  if (hosts.length === 1 && hosts[0].host === "" ) {
    return { status: "info", hosts, issues: ["mx_null"] };
  }
  if (hosts.length === 1 && hosts[0].pref === 0 && hosts[0].host === ".") {
    return { status: "info", hosts, issues: ["mx_null"] };
  }
  const issues: string[] = [];
  if (hosts.length === 1) issues.push("mx_single");
  return { status: "pass", hosts, issues };
}

// ---------------------------------------------------------------------------
// SPF
// ---------------------------------------------------------------------------

export type SpfResult = {
  status: CheckStatus;
  record: string | null;
  records: string[];
  allMechanism: string | null;
  lookupMechanisms: number;
  issues: string[];
};

export function evaluateSpf(txtRecords: string[]): SpfResult {
  const records = txtRecords.filter((r) =>
    /^v=spf1(\s|$)/i.test(r.trim())
  );
  if (records.length === 0) {
    return {
      status: "error",
      record: null,
      records,
      allMechanism: null,
      lookupMechanisms: 0,
      issues: ["spf_none"],
    };
  }
  if (records.length > 1) {
    return {
      status: "error",
      record: records[0],
      records,
      allMechanism: null,
      lookupMechanisms: 0,
      issues: ["spf_multiple"],
    };
  }
  const record = records[0].trim();
  const terms = record.split(/\s+/).slice(1);
  const issues: string[] = [];
  let allMechanism: string | null = null;
  let hasRedirect = false;
  let lookups = 0;

  for (const term of terms) {
    const lower = term.toLowerCase();
    if (/^[+\-~?]?all$/.test(lower)) {
      allMechanism = lower.length === 3 ? "+all" : lower;
    }
    if (/^(include:|a$|a:|a\/|mx$|mx:|mx\/|ptr|exists:)/.test(lower)) {
      lookups++;
    }
    if (lower.startsWith("redirect=")) {
      hasRedirect = true;
      lookups++;
    }
  }

  let status: CheckStatus = "pass";
  if (allMechanism === "+all") {
    status = "error";
    issues.push("spf_plus_all");
  } else if (allMechanism === "?all") {
    status = "warning";
    issues.push("spf_neutral_all");
  } else if (!allMechanism && !hasRedirect) {
    status = "warning";
    issues.push("spf_no_all");
  }
  if (lookups > 10) {
    if (status === "pass") status = "warning";
    issues.push("spf_too_many_lookups");
  }
  return {
    status,
    record,
    records,
    allMechanism,
    lookupMechanisms: lookups,
    issues,
  };
}

// ---------------------------------------------------------------------------
// DMARC
// ---------------------------------------------------------------------------

export type DmarcResult = {
  status: CheckStatus;
  record: string | null;
  policy: string | null;
  subdomainPolicy: string | null;
  rua: string | null;
  pct: number | null;
  issues: string[];
};

export function evaluateDmarc(txtRecords: string[]): DmarcResult {
  const records = txtRecords.filter((r) => /^v=DMARC1(\s*;|$)/i.test(r.trim()));
  if (records.length === 0) {
    return {
      status: "error",
      record: null,
      policy: null,
      subdomainPolicy: null,
      rua: null,
      pct: null,
      issues: ["dmarc_none"],
    };
  }
  if (records.length > 1) {
    return {
      status: "error",
      record: records[0],
      policy: null,
      subdomainPolicy: null,
      rua: null,
      pct: null,
      issues: ["dmarc_multiple"],
    };
  }
  const record = records[0].trim();
  const tags = new Map<string, string>();
  for (const part of record.split(";")) {
    const [k, ...rest] = part.split("=");
    if (k && rest.length > 0) tags.set(k.trim().toLowerCase(), rest.join("=").trim());
  }
  const policy = tags.get("p") ?? null;
  const subdomainPolicy = tags.get("sp") ?? null;
  const rua = tags.get("rua") ?? null;
  const pct = tags.has("pct") ? Number(tags.get("pct")) : null;

  const issues: string[] = [];
  let status: CheckStatus = "pass";
  if (!policy) {
    status = "error";
    issues.push("dmarc_no_policy");
  } else if (policy.toLowerCase() === "none") {
    status = "warning";
    issues.push("dmarc_policy_none");
  }
  if (pct !== null && pct < 100) {
    if (status === "pass") status = "warning";
    issues.push("dmarc_pct");
  }
  if (!rua) {
    issues.push("dmarc_no_rua");
    if (status === "pass") status = "warning";
  }
  return { status, record, policy, subdomainPolicy, rua, pct, issues };
}

// ---------------------------------------------------------------------------
// DKIM
// ---------------------------------------------------------------------------

export type DkimResult = {
  status: CheckStatus;
  record: string | null;
  keyType: string | null;
  issues: string[];
};

export function evaluateDkim(txtRecords: string[] | null): DkimResult {
  if (txtRecords === null) {
    return { status: "not_tested", record: null, keyType: null, issues: [] };
  }
  const records = txtRecords.filter((r) =>
    /(^|;)\s*p=/.test(r) || /^v=DKIM1/i.test(r.trim())
  );
  if (records.length === 0) {
    return {
      status: "error",
      record: null,
      keyType: null,
      issues: ["dkim_none"],
    };
  }
  const record = records[0].trim();
  const tags = new Map<string, string>();
  for (const part of record.split(";")) {
    const [k, ...rest] = part.split("=");
    if (k) tags.set(k.trim().toLowerCase(), rest.join("=").trim());
  }
  const p = tags.get("p") ?? "";
  const keyType = tags.get("k") ?? "rsa";
  if (p.length === 0) {
    return {
      status: "error",
      record,
      keyType,
      issues: ["dkim_revoked"],
    };
  }
  return { status: "pass", record, keyType, issues: [] };
}
