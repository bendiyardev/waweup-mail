import { describe, expect, it } from "vitest";
import {
  evaluateDkim,
  evaluateDmarc,
  evaluateMx,
  evaluateSpf,
  unquoteTxt,
} from "@/lib/mail";

describe("unquoteTxt", () => {
  it("strips quotes from single-chunk TXT data", () => {
    expect(unquoteTxt('"v=spf1 include:_spf.google.com ~all"')).toBe(
      "v=spf1 include:_spf.google.com ~all"
    );
  });

  it("joins multi-chunk TXT data", () => {
    expect(unquoteTxt('"part-one" "part-two"')).toBe("part-onepart-two");
  });

  it("returns unquoted data unchanged", () => {
    expect(unquoteTxt("plain")).toBe("plain");
  });
});

describe("evaluateMx", () => {
  it("passes with multiple hosts sorted by preference", () => {
    const r = evaluateMx(["20 alt.example.com.", "10 mail.example.com."]);
    expect(r.status).toBe("pass");
    expect(r.hosts[0]).toEqual({ pref: 10, host: "mail.example.com" });
  });

  it("errors when no MX exists", () => {
    const r = evaluateMx([]);
    expect(r.status).toBe("error");
    expect(r.issues).toContain("mx_none");
  });

  it("detects null MX (RFC 7505)", () => {
    const r = evaluateMx(["0 ."]);
    expect(r.status).toBe("info");
    expect(r.issues).toContain("mx_null");
  });

  it("warns on a single MX host", () => {
    const r = evaluateMx(["10 mail.example.com."]);
    expect(r.status).toBe("pass");
    expect(r.issues).toContain("mx_single");
  });
});

describe("evaluateSpf", () => {
  it("passes a strict record", () => {
    const r = evaluateSpf(["v=spf1 include:_spf.google.com ~all"]);
    expect(r.status).toBe("pass");
    expect(r.allMechanism).toBe("~all");
    expect(r.lookupMechanisms).toBe(1);
  });

  it("errors when missing", () => {
    const r = evaluateSpf(["some-verification=abc"]);
    expect(r.status).toBe("error");
    expect(r.issues).toContain("spf_none");
  });

  it("errors on multiple records", () => {
    const r = evaluateSpf(["v=spf1 ~all", "v=spf1 -all"]);
    expect(r.status).toBe("error");
    expect(r.issues).toContain("spf_multiple");
  });

  it("errors on +all", () => {
    const r = evaluateSpf(["v=spf1 +all"]);
    expect(r.status).toBe("error");
    expect(r.issues).toContain("spf_plus_all");
  });

  it("warns on ?all and missing all", () => {
    expect(evaluateSpf(["v=spf1 mx ?all"]).issues).toContain("spf_neutral_all");
    expect(evaluateSpf(["v=spf1 mx"]).issues).toContain("spf_no_all");
  });

  it("warns on more than 10 lookup mechanisms", () => {
    const record =
      "v=spf1 " +
      Array.from({ length: 11 }, (_, i) => `include:x${i}.example.com`).join(
        " "
      ) +
      " ~all";
    const r = evaluateSpf([record]);
    expect(r.lookupMechanisms).toBe(11);
    expect(r.issues).toContain("spf_too_many_lookups");
  });
});

describe("evaluateDmarc", () => {
  it("passes reject policy with rua", () => {
    const r = evaluateDmarc([
      "v=DMARC1; p=reject; rua=mailto:dmarc@example.com",
    ]);
    expect(r.status).toBe("pass");
    expect(r.policy).toBe("reject");
    expect(r.rua).toContain("mailto:");
  });

  it("errors when missing", () => {
    const r = evaluateDmarc([]);
    expect(r.status).toBe("error");
    expect(r.issues).toContain("dmarc_none");
  });

  it("warns on p=none", () => {
    const r = evaluateDmarc([
      "v=DMARC1; p=none; rua=mailto:dmarc@example.com",
    ]);
    expect(r.status).toBe("warning");
    expect(r.issues).toContain("dmarc_policy_none");
  });

  it("warns on partial pct and missing rua", () => {
    const r = evaluateDmarc(["v=DMARC1; p=reject; pct=50"]);
    expect(r.status).toBe("warning");
    expect(r.issues).toContain("dmarc_pct");
    expect(r.issues).toContain("dmarc_no_rua");
  });
});

describe("evaluateDkim", () => {
  it("is not_tested without a selector", () => {
    expect(evaluateDkim(null).status).toBe("not_tested");
  });

  it("passes a valid key", () => {
    const r = evaluateDkim(["v=DKIM1; k=rsa; p=MIGfMA0GCSqGSIb3DQEBAQUAA4GN"]);
    expect(r.status).toBe("pass");
    expect(r.keyType).toBe("rsa");
  });

  it("errors when the selector has no record", () => {
    const r = evaluateDkim([]);
    expect(r.status).toBe("error");
    expect(r.issues).toContain("dkim_none");
  });

  it("detects revoked keys (empty p=)", () => {
    const r = evaluateDkim(["v=DKIM1; k=rsa; p="]);
    expect(r.status).toBe("error");
    expect(r.issues).toContain("dkim_revoked");
  });
});
