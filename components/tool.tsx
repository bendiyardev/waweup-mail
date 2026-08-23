"use client";

import { useCallback, useState } from "react";
import { useI18n } from "@/components/site-chrome";
import { dohResolve, normalizeDomain, TYPE_IDS } from "@/lib/doh";
import {
  evaluateDkim,
  evaluateDmarc,
  evaluateMx,
  evaluateSpf,
  unquoteTxt,
  type CheckStatus,
  type DkimResult,
  type DmarcResult,
  type MxResult,
  type SpfResult,
} from "@/lib/mail";
import type { DictKey } from "@/lib/dict";

type Results = {
  domain: string;
  mx: MxResult;
  spf: SpfResult;
  dmarc: DmarcResult;
  dkim: DkimResult;
};

const STATUS_KEY: Record<CheckStatus, DictKey> = {
  pass: "statusPass",
  warning: "statusWarning",
  error: "statusError",
  not_tested: "statusNotTested",
  info: "statusInfo",
};

const STATUS_CLS: Record<CheckStatus, string> = {
  pass: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-900",
  warning:
    "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-900",
  error:
    "bg-red-50 text-red-700 border-red-200 dark:bg-red-950 dark:text-red-300 dark:border-red-900",
  not_tested:
    "bg-hover text-secondary border-border",
  info: "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950 dark:text-sky-300 dark:border-sky-900",
};

function txtAnswers(
  answers: { type: number; data: string }[] | undefined
): string[] {
  return (answers ?? [])
    .filter((a) => a.type === TYPE_IDS.TXT)
    .map((a) => unquoteTxt(a.data));
}

export default function Tool() {
  const { t } = useI18n();
  const [domain, setDomain] = useState("");
  const [selector, setSelector] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<Results | null>(null);

  const check = useCallback(async () => {
    let host: string;
    try {
      host = normalizeDomain(domain);
    } catch {
      setError(t("errInvalidDomain"));
      setResults(null);
      return;
    }
    const sel = selector.trim();
    setError(null);
    setLoading(true);
    setResults(null);
    try {
      const [mxRes, txtRes, dmarcRes, dkimRes] = await Promise.all([
        dohResolve(host, "MX"),
        dohResolve(host, "TXT"),
        dohResolve(`_dmarc.${host}`, "TXT"),
        sel.length > 0
          ? dohResolve(`${sel}._domainkey.${host}`, "TXT")
          : Promise.resolve(null),
      ]);
      setResults({
        domain: host,
        mx: evaluateMx(
          (mxRes.Answer ?? [])
            .filter((a) => a.type === TYPE_IDS.MX)
            .map((a) => a.data)
        ),
        spf: evaluateSpf(txtAnswers(txtRes.Answer)),
        dmarc: evaluateDmarc(txtAnswers(dmarcRes.Answer)),
        dkim: evaluateDkim(dkimRes === null ? null : txtAnswers(dkimRes.Answer)),
      });
    } catch {
      setError(t("errNetwork"));
    } finally {
      setLoading(false);
    }
  }, [domain, selector, t]);

  const inputCls =
    "h-10 w-full rounded-lg border border-border bg-card px-3 text-sm text-foreground outline-none transition-colors focus:border-muted";

  const rows: {
    label: string;
    status: CheckStatus;
    record: string | null;
    issues: string[];
    extra?: React.ReactNode;
  }[] = results
    ? [
        {
          label: "MX",
          status: results.mx.status,
          record: null,
          issues: results.mx.issues,
          extra:
            results.mx.hosts.length > 0 ? (
              <ul className="mt-2 space-y-1">
                {results.mx.hosts.map((h, i) => (
                  <li key={i} className="font-mono text-[12px] text-foreground">
                    <span className="text-muted">{h.pref}</span> {h.host}
                  </li>
                ))}
              </ul>
            ) : null,
        },
        {
          label: "SPF",
          status: results.spf.status,
          record: results.spf.record,
          issues: results.spf.issues,
        },
        {
          label: "DMARC",
          status: results.dmarc.status,
          record: results.dmarc.record,
          issues: results.dmarc.issues,
        },
        {
          label: "DKIM",
          status: results.dkim.status,
          record: results.dkim.record,
          issues: results.dkim.issues,
        },
      ]
    : [];

  return (
    <div className="w-full rounded-2xl border border-border bg-card p-[18px] sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void check();
        }}
        className="flex flex-col gap-3 sm:flex-row"
      >
        <div className="flex-1">
          <label className="text-[11px] font-medium uppercase tracking-wide text-muted">
            {t("domainLabel")}
          </label>
          <input
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            placeholder={t("domainPlaceholder")}
            className={`${inputCls} mt-1.5 font-mono text-[13px]`}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            inputMode="url"
          />
        </div>
        <div className="sm:w-44">
          <label className="text-[11px] font-medium uppercase tracking-wide text-muted">
            {t("selectorLabel")}
          </label>
          <input
            value={selector}
            onChange={(e) => setSelector(e.target.value)}
            placeholder={t("selectorPlaceholder")}
            className={`${inputCls} mt-1.5 font-mono text-[13px]`}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
          />
        </div>
        <div className="flex items-end">
          <button
            type="submit"
            disabled={loading || domain.trim().length === 0}
            className="h-10 w-full rounded-lg bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-90 disabled:opacity-50 sm:w-auto"
          >
            {loading ? t("checking") : t("check")}
          </button>
        </div>
      </form>

      {error ? (
        <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[13px] text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
          {error}
        </p>
      ) : null}

      {results ? (
        <div className="mt-5 space-y-3">
          {rows.map((row) => (
            <div
              key={row.label}
              className="rounded-lg border border-border p-3"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[13px] font-semibold text-foreground">
                  {row.label}
                </span>
                <span
                  className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${STATUS_CLS[row.status]}`}
                >
                  {t(STATUS_KEY[row.status])}
                </span>
              </div>
              {row.record ? (
                <p className="mt-2 break-all rounded-md bg-hover px-2.5 py-1.5 font-mono text-[12px] text-secondary">
                  {row.record}
                </p>
              ) : null}
              {row.extra}
              {row.status === "not_tested" ? (
                <p className="mt-2 text-[12px] leading-relaxed text-muted">
                  {t("dkimNotTestedNote")}
                </p>
              ) : null}
              {row.issues.length > 0 ? (
                <ul className="mt-2 space-y-1">
                  {row.issues.map((code) => (
                    <li
                      key={code}
                      className="text-[12px] leading-relaxed text-secondary"
                    >
                      · {t(code as DictKey)}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}

      <p className="mt-4 text-[12px] leading-relaxed text-muted">
        {t("resolverNote")}
      </p>
    </div>
  );
}
