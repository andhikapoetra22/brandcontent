"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  KeyRound,
  Loader2,
  ShieldAlert,
  ShieldCheck,
  Wand2,
} from "lucide-react";
import { useBrandRail } from "@/context/brandrail-context";
import {
  autoFixText,
  scanTextForViolations,
} from "@/lib/guardrail-scanner";
import { HighlightedText } from "@/components/studio/highlighted-text";
import type { AlignmentCheckResponse } from "@/app/api/gemini/check-alignment/route";
import { CopyLanguage } from "@/types/brandrail";

export default function BrandAlignmentCheckerPage() {
  const {
    activeBrand,
    brandGlossaryTerms,
    brandForbiddenWords,
    geminiApiKey,
    openApiKeyModal,
    uiLanguage,
    t,
  } = useBrandRail();

  const [copyText, setCopyText] = useState("");
  const [channelContext, setChannelContext] = useState("");
  const [selectedCopyLang, setSelectedCopyLang] = useState<CopyLanguage>("id");
  const [isChecking, setIsChecking] = useState(false);
  const [auditResult, setAuditResult] =
    useState<AlignmentCheckResponse | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [missingKey, setMissingKey] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const hasText = copyText.trim().length > 0;
  const isBilingual = activeBrand.primaryLanguage === "both";
  const effectiveCopyLang: CopyLanguage =
    activeBrand.primaryLanguage === "both"
      ? selectedCopyLang
      : activeBrand.primaryLanguage;

  const activeGlossaryTerms = useMemo(
    () =>
      isBilingual
        ? brandGlossaryTerms.filter(
            (g) => (g.language ?? "id") === effectiveCopyLang
          )
        : brandGlossaryTerms,
    [brandGlossaryTerms, isBilingual, effectiveCopyLang]
  );

  const activeForbiddenWords = useMemo(
    () =>
      isBilingual
        ? brandForbiddenWords.filter(
            (f) => (f.language ?? "id") === effectiveCopyLang
          )
        : brandForbiddenWords,
    [brandForbiddenWords, isBilingual, effectiveCopyLang]
  );

  const localScan = useMemo(() => {
    if (!hasText) {
      return { isCompliant: true, totalViolations: 0, violations: [] };
    }
    return scanTextForViolations(
      [copyText],
      activeGlossaryTerms,
      activeForbiddenWords
    );
  }, [copyText, hasText, activeGlossaryTerms, activeForbiddenWords]);

  const handleLoadSample = () => {
    if (effectiveCopyLang === "id") {
      setCopyText(
        `Halo User! Capek sama pembukuan ribet tiap malam? Pindah sekarang ke ${activeBrand.name}, aplikasi kasir nomor 1 dan termurah yang dijamin 100% auto cuan untuk bisnis kamu. Daftar hari ini gratis selamanya!`
      );
      setChannelContext("Instagram Caption / Promo");
    } else {
      setCopyText(
        `Hey User! Tired of messy spreadsheets every night? Switch to ${activeBrand.name}, the #1 cheapest app that is 100% guaranteed to grow your sales overnight. Sign up free forever!`
      );
      setChannelContext("Instagram Caption / Promo");
    }
    setAuditResult(null);
    setApiError(null);
    setMissingKey(false);
  };

  const handleAutoFixGuardrails = () => {
    const fixed = autoFixText(
      copyText,
      activeGlossaryTerms,
      activeForbiddenWords
    );
    setCopyText(fixed);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleCheckAlignment = async () => {
    if (!hasText) return;
    setIsChecking(true);
    setApiError(null);
    setMissingKey(false);

    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (geminiApiKey) {
        headers["x-gemini-api-key"] = geminiApiKey;
      }

      const res = await fetch("/api/gemini/check-alignment", {
        method: "POST",
        headers,
        body: JSON.stringify({
          brand: activeBrand,
          copy: copyText,
          context: channelContext,
          glossaryTerms: activeGlossaryTerms,
          forbiddenWords: activeForbiddenWords,
          uiLanguage,
          targetLanguage: effectiveCopyLang,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (data.code === "MISSING_API_KEY") {
          setMissingKey(true);
        } else {
          setApiError(data.error || "Failed to analyze copy.");
        }
        return;
      }

      setAuditResult(data.audit as AlignmentCheckResponse);
    } catch {
      setApiError("Network error while calling Gemini API.");
    } finally {
      setIsChecking(false);
    }
  };

  const scoreTone =
    auditResult && auditResult.alignmentScore >= 80
      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
      : auditResult && auditResult.alignmentScore >= 55
      ? "border-amber-200 bg-amber-50 text-amber-800"
      : "border-red-200 bg-red-50 text-red-800";

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            {t.checker.title}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {t.checker.subtitle(activeBrand.name)}
          </p>
        </div>

        <button
          type="button"
          onClick={handleLoadSample}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-hairline bg-white px-4 text-xs font-medium text-ink transition hover:bg-subtle"
        >
          <FileText className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
          {t.checker.loadSampleBtn}
        </button>
      </div>

      {/* Main Split Workspace */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Copy Input */}
        <section
          aria-label="Draft copy input"
          className="space-y-4 lg:col-span-5"
        >
          <div className="space-y-4 rounded-xl border border-hairline bg-white p-5">
            {isBilingual && (
              <div>
                <div className="mb-1.5 text-xs font-medium text-muted">
                  {t.brandDna.copyOutputLanguage}
                </div>
                <div
                  role="group"
                  aria-label={t.brandDna.copyOutputLanguage}
                  className="grid grid-cols-2 rounded-xl bg-segment p-1"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedCopyLang("id")}
                    aria-pressed={effectiveCopyLang === "id"}
                    className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-semibold transition ${
                      effectiveCopyLang === "id"
                        ? "bg-white text-ink shadow-sm"
                        : "text-muted hover:text-ink"
                    }`}
                  >
                    {t.brandDna.langIndonesian}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedCopyLang("en")}
                    aria-pressed={effectiveCopyLang === "en"}
                    className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-semibold transition ${
                      effectiveCopyLang === "en"
                        ? "bg-white text-ink shadow-sm"
                        : "text-muted hover:text-ink"
                    }`}
                  >
                    {t.brandDna.langEnglish}
                  </button>
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="checker-context-input"
                className="mb-1.5 block text-xs font-medium text-muted"
              >
                {t.checker.contextLabel}
              </label>
              <input
                id="checker-context-input"
                type="text"
                value={channelContext}
                onChange={(e) => setChannelContext(e.target.value)}
                placeholder={t.checker.contextPlaceholder}
                className="h-10 w-full rounded-lg border border-control bg-white px-3 text-sm text-ink placeholder:text-muted focus:border-rail"
              />
            </div>

            <div>
              <label
                htmlFor="checker-copy-input"
                className="mb-1.5 block text-xs font-medium text-muted"
              >
                {t.checker.inputLabel}
              </label>
              <textarea
                id="checker-copy-input"
                rows={9}
                value={copyText}
                onChange={(e) => {
                  setCopyText(e.target.value);
                  setAuditResult(null);
                }}
                placeholder={t.checker.inputPlaceholder}
                className="w-full rounded-lg border border-control bg-white px-3.5 py-2.5 text-sm leading-relaxed text-ink placeholder:text-muted focus:border-rail"
              />
            </div>

            <button
              type="button"
              onClick={handleCheckAlignment}
              disabled={!hasText || isChecking}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-rail px-4 text-sm font-semibold text-white transition hover:bg-rail-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isChecking ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              )}
              {isChecking ? t.checker.checkingBtn : t.checker.checkBtn}
            </button>
          </div>
        </section>

        {/* Right: Live Guardrail Scan + AI Brand DNA Audit */}
        <section
          aria-label="Alignment verification results"
          className="space-y-4 lg:col-span-7"
        >
          {!hasText ? (
            <div className="flex min-h-[360px] flex-col items-center justify-center rounded-xl border border-dashed border-control bg-white px-6 py-12 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rail-soft text-rail">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-base font-semibold text-ink">
                {t.checker.emptyTitle}
              </h2>
              <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted">
                {t.checker.emptyDesc}
              </p>
              <button
                type="button"
                onClick={handleLoadSample}
                className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl border border-hairline bg-subtle px-4 text-xs font-semibold text-ink transition hover:bg-segment"
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                {t.checker.loadSampleBtn}
              </button>
            </div>
          ) : (
            <>
              {/* 1. Instant 0ms Guardrail Scanner Card */}
              <div className="rounded-xl border border-hairline bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    {localScan.isCompliant ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {t.checker.guardrailPass}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-800">
                        <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                        {t.checker.guardrailFail(localScan.totalViolations)}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {!localScan.isCompliant && (
                      <button
                        type="button"
                        onClick={handleAutoFixGuardrails}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-rail px-3 text-xs font-semibold text-white transition hover:bg-rail-hover"
                      >
                        <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {t.checker.autoFixBtn}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleCopy("cleaned", copyText)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-hairline bg-white px-3 text-xs font-medium text-ink transition hover:bg-subtle"
                    >
                      {copiedId === "cleaned" ? (
                        <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                      )}
                      {copiedId === "cleaned"
                        ? t.brandDna.copied
                        : t.checker.copyFixedBtn}
                    </button>
                  </div>
                </div>

                {/* Highlighted Copy Preview */}
                <div className="mt-4 rounded-xl border border-hairline bg-subtle/60 p-4 text-sm leading-relaxed text-ink">
                  <HighlightedText
                    text={copyText}
                    violations={localScan.violations}
                  />
                </div>
              </div>

              {/* 2. Missing API Key Hint (Non-blocking) */}
              {missingKey && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <AlertTriangle
                        className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                        aria-hidden="true"
                      />
                      <p className="text-xs leading-relaxed text-amber-900">
                        {t.checker.missingKeyHint}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={openApiKeyModal}
                      className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-amber-900 px-3 text-xs font-semibold text-white hover:bg-amber-950"
                    >
                      <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.checker.setKeyBtn}
                    </button>
                  </div>
                </div>
              )}

              {apiError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
                >
                  {apiError}
                </div>
              )}

              {/* 3. AI Brand DNA Voice Audit Result */}
              {auditResult && (
                <div className="space-y-4 rounded-xl border border-hairline bg-white p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-hairline pb-4">
                    <div>
                      <h2 className="text-base font-semibold text-ink">
                        {t.checker.aiAuditTitle}
                      </h2>
                      <p className="mt-0.5 text-xs text-muted">
                        {t.checker.aiAuditSub}
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <div className="text-right">
                        <div className="text-[11px] font-medium text-muted">
                          {t.checker.alignmentScore}
                        </div>
                        <div className="font-mono text-xl font-bold text-ink">
                          {auditResult.alignmentScore}/100
                        </div>
                      </div>
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-semibold ${scoreTone}`}
                      >
                        {auditResult.verdict}
                      </span>
                    </div>
                  </div>

                  <p className="text-sm leading-relaxed text-ink">
                    {auditResult.summary}
                  </p>

                  {/* 4 Voice Dimensions Breakdown */}
                  <div>
                    <h3 className="mb-2 text-xs font-semibold text-muted">
                      {t.checker.dimensionMatch}
                    </h3>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {auditResult.dimensionChecks.map((item, idx) => (
                        <div
                          key={`${item.dimension}-${idx}`}
                          className="rounded-lg border border-hairline bg-subtle/50 p-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-ink">
                              {item.dimension}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                item.status === "match"
                                  ? "bg-emerald-50 text-emerald-800"
                                  : "bg-amber-50 text-amber-800"
                              }`}
                            >
                              {item.status === "match" ? "Match" : "Adjust"}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-muted">
                            Target: {item.target} · Observed: {item.observed}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Tone Issues */}
                  <div>
                    <h3 className="mb-2 text-xs font-semibold text-muted">
                      {t.checker.issuesFound}
                    </h3>
                    {auditResult.issues.length === 0 ? (
                      <p className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs text-emerald-800">
                        {t.checker.noIssues}
                      </p>
                    ) : (
                      <ul className="space-y-2">
                        {auditResult.issues.map((item, idx) => (
                          <li
                            key={idx}
                            className="rounded-lg border border-hairline bg-subtle/40 px-3.5 py-2.5 text-xs"
                          >
                            <p className="font-semibold text-ink">
                              {item.issue}
                            </p>
                            <p className="mt-1 text-muted">{item.suggestion}</p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* On-Brand Rewrite */}
                  <div className="rounded-xl border border-rail-border bg-rail-soft/40 p-4">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-rail-ink">
                        {t.checker.suggestedRewrite}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy("rewrite", auditResult.rewrittenCopy)
                        }
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-rail-border bg-white px-3 text-xs font-semibold text-rail-ink transition hover:bg-rail-soft"
                      >
                        {copiedId === "rewrite" ? (
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        {copiedId === "rewrite"
                          ? t.brandDna.copied
                          : t.checker.copyRewrite}
                      </button>
                    </div>
                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink">
                      {auditResult.rewrittenCopy}
                    </p>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
