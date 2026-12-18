"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  EyeOff,
  Loader2,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Wand2,
} from "lucide-react";
import { useBrandRail } from "@/context/brandrail-context";
import {
  autoFixText,
  scanTextForViolations,
} from "@/lib/guardrail-scanner";
import { HighlightedText } from "@/components/studio/highlighted-text";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import type { AlignmentCheckResponse } from "@/app/api/gemini/check-alignment/route";
import { CopyLanguage } from "@/types/brandrail";

interface CheckerDraftSnapshot {
  copyText: string;
  channelContext: string;
  selectedCopyLang: CopyLanguage;
  ignoredViolationIds: string[];
  auditResult: AlignmentCheckResponse | null;
}

const SCAN_BUFFER_MS = 450;

function getDraftStorageKey(brandId: string): string {
  return `brandrail:checker_draft:${brandId}`;
}

export default function BrandAlignmentCheckerPage() {
  const {
    activeBrand,
    displayBrandName,
    brandGlossaryTerms,
    brandForbiddenWords,
    geminiApiKey,
    uiLanguage,
    t,
  } = useBrandRail();

  const [copyText, setCopyText] = useState("");
  const [debouncedCopyText, setDebouncedCopyText] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [channelContext, setChannelContext] = useState("");
  const [selectedCopyLang, setSelectedCopyLang] = useState<CopyLanguage>("id");
  const [ignoredViolationIds, setIgnoredViolationIds] = useState<string[]>([]);
  const [isChecking, setIsChecking] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [auditResult, setAuditResult] =
    useState<AlignmentCheckResponse | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [missingKey, setMissingKey] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [hydratedBrandId, setHydratedBrandId] = useState<string | null>(null);
  const skipNextBufferRef = useRef(false);

  // Hydrate persisted draft when active brand changes
  useEffect(() => {
    const key = getDraftStorageKey(activeBrand.id);
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<CheckerDraftSnapshot>;
        const restoredText = typeof parsed.copyText === "string" ? parsed.copyText : "";
        skipNextBufferRef.current = true;
        setCopyText(restoredText);
        setDebouncedCopyText(restoredText);
        setIsScanning(false);
        setChannelContext(
          typeof parsed.channelContext === "string" ? parsed.channelContext : ""
        );
        setSelectedCopyLang(parsed.selectedCopyLang === "en" ? "en" : "id");
        setIgnoredViolationIds(
          Array.isArray(parsed.ignoredViolationIds)
            ? parsed.ignoredViolationIds
            : []
        );
        setAuditResult(parsed.auditResult ?? null);
      } else {
        skipNextBufferRef.current = true;
        setCopyText("");
        setDebouncedCopyText("");
        setIsScanning(false);
        setChannelContext("");
        setIgnoredViolationIds([]);
        setAuditResult(null);
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydratedBrandId(activeBrand.id);
    }
  }, [activeBrand.id]);

  // Persist draft across page navigation
  useEffect(() => {
    if (hydratedBrandId !== activeBrand.id) return;
    const key = getDraftStorageKey(activeBrand.id);
    try {
      const snapshot: CheckerDraftSnapshot = {
        copyText,
        channelContext,
        selectedCopyLang,
        ignoredViolationIds,
        auditResult,
      };
      window.localStorage.setItem(key, JSON.stringify(snapshot));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    hydratedBrandId,
    activeBrand.id,
    copyText,
    channelContext,
    selectedCopyLang,
    ignoredViolationIds,
    auditResult,
  ]);

  // Visual guardrail scan buffer whenever user edits copyText
  useEffect(() => {
    if (skipNextBufferRef.current) {
      skipNextBufferRef.current = false;
      return;
    }

    if (!copyText.trim()) {
      setDebouncedCopyText("");
      setIsScanning(false);
      return;
    }

    setIsScanning(true);
    const timer = window.setTimeout(() => {
      setDebouncedCopyText(copyText);
      setIsScanning(false);
    }, SCAN_BUFFER_MS);

    return () => window.clearTimeout(timer);
  }, [copyText]);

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

  const rawScan = useMemo(() => {
    if (!debouncedCopyText.trim()) {
      return { isCompliant: true, totalViolations: 0, violations: [] };
    }
    return scanTextForViolations(
      [debouncedCopyText],
      activeGlossaryTerms,
      activeForbiddenWords
    );
  }, [debouncedCopyText, activeGlossaryTerms, activeForbiddenWords]);

  const activeViolations = useMemo(
    () =>
      rawScan.violations.filter((v) => !ignoredViolationIds.includes(v.id)),
    [rawScan.violations, ignoredViolationIds]
  );

  const ignoredViolations = useMemo(
    () => rawScan.violations.filter((v) => ignoredViolationIds.includes(v.id)),
    [rawScan.violations, ignoredViolationIds]
  );

  const activeTotalViolations = useMemo(
    () => activeViolations.reduce((sum, v) => sum + v.count, 0),
    [activeViolations]
  );

  const isGuardrailCompliant = activeTotalViolations === 0;

  const handleIgnoreViolation = (violationId: string) => {
    setIgnoredViolationIds((prev) =>
      prev.includes(violationId) ? prev : [...prev, violationId]
    );
  };

  const handleRestoreViolation = (violationId: string) => {
    setIgnoredViolationIds((prev) => prev.filter((id) => id !== violationId));
  };

  const handleClearDraft = () => {
    skipNextBufferRef.current = true;
    setCopyText("");
    setDebouncedCopyText("");
    setIsScanning(false);
    setChannelContext("");
    setIgnoredViolationIds([]);
    setAuditResult(null);
    setApiError(null);
  };

  const handleAutoFixGuardrails = () => {
    const fixed = autoFixText(
      copyText,
      activeGlossaryTerms,
      activeForbiddenWords,
      ignoredViolationIds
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
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          {t.checker.title}
        </h1>
        <p className="mt-1 text-sm text-muted">
          {t.checker.subtitle(displayBrandName)}
        </p>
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
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor="checker-copy-input"
                  className="block text-xs font-medium text-muted"
                >
                  {t.checker.inputLabel}
                </label>
                {hasText && (
                  <div className="flex items-center gap-2.5">
                    <span className="text-[11px] text-muted">
                      {t.checker.draftSavedHint}
                    </span>
                    <button
                      type="button"
                      onClick={() => setConfirmClearOpen(true)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-muted transition hover:text-red-700"
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                      {t.checker.clearBtn}
                    </button>
                  </div>
                )}
              </div>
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
            </div>
          ) : (
            <>
              {/* 1. Buffered Guardrail Scanner Card */}
              <div className="rounded-xl border border-hairline bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {isScanning ? (
                      <span
                        role="status"
                        aria-live="polite"
                        className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800"
                      >
                        <Loader2
                          className="h-3.5 w-3.5 animate-spin"
                          aria-hidden="true"
                        />
                        {t.checker.scanningStatus}
                      </span>
                    ) : isGuardrailCompliant ? (
                      <span
                        role="status"
                        aria-live="polite"
                        className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {t.checker.guardrailPass}
                      </span>
                    ) : (
                      <span
                        role="status"
                        aria-live="polite"
                        className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-800"
                      >
                        <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                        {t.checker.guardrailFail(activeTotalViolations)}
                      </span>
                    )}

                    {!isScanning && (
                      <span className="text-[11px] text-muted">
                        {t.checker.checkedJustNow}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {!isScanning && !isGuardrailCompliant && (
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
                <div
                  className={`mt-4 whitespace-pre-wrap rounded-xl border border-hairline bg-subtle/60 p-4 text-sm leading-relaxed text-ink transition-opacity ${
                    isScanning ? "opacity-60" : "opacity-100"
                  }`}
                >
                  <HighlightedText
                    text={isScanning ? copyText : debouncedCopyText}
                    violations={isScanning ? [] : activeViolations}
                    onIgnoreViolation={handleIgnoreViolation}
                    ignoreLabel={t.checker.ignoreRuleBtn}
                    uiLanguage={uiLanguage}
                  />
                </div>

                {/* Active Violation Chips with Ignore Button */}
                {!isScanning && activeViolations.length > 0 && (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {activeViolations.map((v) => (
                      <div
                        key={v.id}
                        className={`inline-flex items-center gap-2 rounded-lg border px-2.5 py-1 text-xs ${
                          v.ruleType === "avoided_term"
                            ? "border-amber-200 bg-amber-50 text-amber-900"
                            : "border-red-200 bg-red-50 text-red-900"
                        }`}
                      >
                        <span className="font-medium">&ldquo;{v.term}&rdquo;</span>
                        {v.replacement && (
                          <span className="text-[11px] opacity-80">
                            &rarr; {v.replacement}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => handleIgnoreViolation(v.id)}
                          className="inline-flex items-center gap-1 rounded-md border border-current/20 bg-white/80 px-1.5 py-0.5 text-[11px] font-medium transition hover:bg-white"
                        >
                          <EyeOff className="h-3 w-3" aria-hidden="true" />
                          {t.checker.ignoreBtn}
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Ignored Rules Bar with Restore */}
                {!isScanning && ignoredViolations.length > 0 && (
                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-hairline pt-3">
                    <span className="text-[11px] font-medium text-muted">
                      {t.checker.ignoredLabel} ({t.checker.ignoredCount(ignoredViolations.length)}):
                    </span>
                    {ignoredViolations.map((v) => (
                      <div
                        key={v.id}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-subtle px-2.5 py-1 text-xs text-muted"
                      >
                        <span className="line-through">{v.term}</span>
                        <button
                          type="button"
                          onClick={() => handleRestoreViolation(v.id)}
                          className="inline-flex items-center gap-1 font-medium text-ink transition hover:text-rail"
                        >
                          <RotateCcw className="h-3 w-3" aria-hidden="true" />
                          {t.checker.restoreBtn}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 2. Service Temporarily Unavailable Notice (Non-blocking) */}
              {missingKey && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle
                      className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                      aria-hidden="true"
                    />
                    <p className="text-xs leading-relaxed text-amber-900">
                      {t.checker.missingKeyHint}
                    </p>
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

      <ConfirmDialog
        open={confirmClearOpen}
        title={
          uiLanguage === "id" ? "Bersihkan draf copy?" : "Clear copy draft?"
        }
        description={
          uiLanguage === "id"
            ? "Teks draf yang sedang Anda periksa dan hasil auditnya akan dihapus."
            : "The draft copy you are checking and its audit result will be cleared."
        }
        confirmLabel={t.checker.clearBtn}
        cancelLabel={t.modals.cancel}
        onConfirm={() => {
          handleClearDraft();
          setConfirmClearOpen(false);
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
}
