"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Edit3,
  EyeOff,
  Loader2,
  PenLine,
  Plus,
  RotateCcw,
  Trash2,
  Wand2,
} from "lucide-react";
import { HighlightedText } from "@/components/studio/highlighted-text";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useBrandRail } from "@/context/brandrail-context";
import {
  autoFixPayload,
  extractPayloadStrings,
  scanPayloadForViolations,
} from "@/lib/guardrail-scanner";
import {
  ContentFormat,
  CopyLanguage,
  GeneratedPayload,
} from "@/types/brandrail";

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const DURATION_PRESETS = [15, 30, 45, 60];
const SLIDE_PRESETS = [5, 8, 10, 15, 20];

export default function ContentStudioPage() {
  const {
    activeBrand,
    displayBrandName,
    brandGlossaryTerms,
    brandKeyMessages,
    brandForbiddenWords,
    brandHistory,
    isGuest,
    isPro,
    effectiveGenerationsLimit,
    canGenerateContent,
    remainingGenerations,
    geminiApiKey,
    openUpgradeModal,
    recordGeneration,
    updateGeneratedContent,
    uiLanguage,
    t,
  } = useBrandRail();

  const formatOptions: Array<{ id: ContentFormat; label: string }> = [
    { id: "video_script", label: t.studio.formatVideo },
    { id: "carousel", label: t.studio.formatCarousel },
    { id: "single_post", label: t.studio.formatSinglePost },
    { id: "caption", label: t.studio.formatCaption },
  ];

  const [format, setFormat] = useState<ContentFormat>("video_script");
  const [durationInput, setDurationInput] = useState<string>("");
  const [slideCount, setSlideCount] = useState<number>(6);
  const [scriptViewMode, setScriptViewMode] = useState<
    "breakdown" | "full_text"
  >("breakdown");
  const [selectedCopyLang, setSelectedCopyLang] = useState<CopyLanguage>("id");
  const [brief, setBrief] = useState("");
  const [selectedMessageIds, setSelectedMessageIds] = useState<string[]>(() =>
    brandKeyMessages.slice(0, 2).map((m) => m.id)
  );

  const [isGenerating, setIsGenerating] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [apiError, setApiError] = useState<string | null>(null);
  const [output, setOutput] = useState<GeneratedPayload | null>(null);
  const [previousOutput, setPreviousOutput] = useState<GeneratedPayload | null>(
    null
  );
  const [ignoredViolationIds, setIgnoredViolationIds] = useState<string[]>([]);
  const [isEditingOutput, setIsEditingOutput] = useState(false);
  const [copied, setCopied] = useState(false);
  const [currentSavedId, setCurrentSavedId] = useState<string | null>(null);
  const [pendingDeleteBeat, setPendingDeleteBeat] = useState<{
    idx: number;
    label: string;
  } | null>(null);

  useEffect(() => {
    if (!isGenerating) {
      setElapsedSeconds(0);
      return;
    }
    setElapsedSeconds(0);
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isGenerating]);

  const applyOutputUpdate = (next: GeneratedPayload) => {
    setOutput(next);
    if (currentSavedId) {
      updateGeneratedContent(currentSavedId, { payload: next });
    }
  };

  const estimatedInfo = useMemo(() => {
    if (format === "video_script") {
      return { range: "15-25s", targetSec: 20 };
    }
    if (format === "carousel") {
      return slideCount >= 10
        ? { range: "20-35s", targetSec: 28 }
        : { range: "12-22s", targetSec: 17 };
    }
    return { range: "8-15s", targetSec: 12 };
  }, [format, slideCount]);

  const generationProgress = Math.min(
    92,
    Math.round(10 + (elapsedSeconds / estimatedInfo.targetSec) * 82)
  );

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

  const activeKeyMessages = useMemo(
    () =>
      isBilingual
        ? brandKeyMessages.filter(
            (m) => (m.language ?? "id") === effectiveCopyLang
          )
        : brandKeyMessages,
    [brandKeyMessages, isBilingual, effectiveCopyLang]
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

  const selectedKeyMessages = useMemo(
    () => activeKeyMessages.filter((m) => selectedMessageIds.includes(m.id)),
    [activeKeyMessages, selectedMessageIds]
  );

  const scanResult = useMemo(() => {
    if (!output) return null;
    return scanPayloadForViolations(
      output,
      activeGlossaryTerms,
      activeForbiddenWords
    );
  }, [output, activeGlossaryTerms, activeForbiddenWords]);

  const toggleMessageId = (id: string) => {
    setSelectedMessageIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleGenerate = async () => {
    if (!canGenerateContent) {
      openUpgradeModal(isGuest ? "guest_limit" : "generation_quota");
      return;
    }

    if (!brief.trim()) {
      setApiError("Mohon isi Campaign Brief terlebih dahulu.");
      return;
    }

    setIsGenerating(true);
    setApiError(null);

    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (geminiApiKey) {
        headers["x-gemini-api-key"] = geminiApiKey;
      }

      const parsedDuration =
        format === "video_script" && durationInput.trim()
          ? Math.max(5, Math.min(300, Math.round(Number(durationInput))))
          : undefined;

      const res = await fetch("/api/gemini/generate-content", {
        method: "POST",
        headers,
        body: JSON.stringify({
          brand: activeBrand,
          format,
          brief,
          glossaryTerms: activeGlossaryTerms,
          selectedKeyMessages,
          forbiddenWords: activeForbiddenWords,
          targetLanguage: effectiveCopyLang,
          durationSeconds:
            parsedDuration && !Number.isNaN(parsedDuration)
              ? parsedDuration
              : undefined,
          slideCount: format === "carousel" ? slideCount : undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal menghasilkan konten.");
      }

      const payload = data.payload as GeneratedPayload;
      const newId = `gen-${Date.now()}`;
      setOutput(payload);
      setCurrentSavedId(newId);
      setPreviousOutput(null);
      setIgnoredViolationIds([]);
      setIsEditingOutput(false);

      recordGeneration({
        id: newId,
        brandId: activeBrand.id,
        format,
        brief,
        injectedMessageIds: selectedMessageIds,
        payload,
        scheduledDate: getTodayDateString(),
        status: "draft",
        channel: "Instagram",
        language: effectiveCopyLang,
        createdAt: new Date().toISOString(),
      });
    } catch (err) {
      setApiError(
        err instanceof Error ? err.message : "Terjadi kesalahan saat generate."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAutoFix = () => {
    if (!output) return;
    setPreviousOutput(output);
    const fixed = autoFixPayload(
      output,
      activeGlossaryTerms,
      activeForbiddenWords,
      ignoredViolationIds
    );
    applyOutputUpdate(fixed);
  };

  const handleIgnoreViolation = (violationId: string) => {
    setIgnoredViolationIds((prev) =>
      prev.includes(violationId) ? prev : [...prev, violationId]
    );
  };

  const handleRestoreViolation = (violationId: string) => {
    setIgnoredViolationIds((prev) => prev.filter((id) => id !== violationId));
  };

  const handleUndoAutoFix = () => {
    if (!previousOutput) return;
    applyOutputUpdate(previousOutput);
    setPreviousOutput(null);
  };

  const handleCopyOutput = async () => {
    if (!output) return;
    const text = extractPayloadStrings(output).join("\n\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const rawViolations = scanResult?.violations ?? [];
  const violations = rawViolations.filter(
    (v) => !ignoredViolationIds.includes(v.id)
  );
  const ignoredViolations = rawViolations.filter((v) =>
    ignoredViolationIds.includes(v.id)
  );
  const activeViolationTotal = violations.reduce((sum, v) => sum + v.count, 0);
  const isOutputCompliant = activeViolationTotal === 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          {t.studio.title}
        </h1>
        <p className="mt-1 text-sm text-muted">
          {t.studio.subtitle(displayBrandName)}
        </p>
      </div>

      {!activeBrand.name.trim() && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rail-border bg-rail-soft/60 px-4 py-3 text-xs text-rail-ink">
          <span>
            {uiLanguage === "id"
              ? "Tips: Lengkapi nama dan deskripsi brand di Brand DNA terlebih dahulu agar hasil konten lebih akurat."
              : "Tip: Add your brand name and business description in Brand DNA first for more tailored copy."}
          </span>
          <Link
            href="/brand-dna?tab=profile"
            className="shrink-0 font-semibold underline-offset-2 hover:underline"
          >
            {uiLanguage === "id" ? "Isi Brand DNA" : "Set up Brand DNA"}
          </Link>
        </div>
      )}

      {/* Open Two-Column Composer & Output */}
      <div className="grid gap-7 lg:grid-cols-12">
        {/* LEFT COLUMN */}
        <section
          aria-label="Content brief and parameters"
          className="space-y-5 lg:col-span-5"
        >
          <div className="space-y-5 rounded-xl border border-hairline bg-white p-5 shadow-[0_1px_2px_rgba(24,24,27,0.03)]">
            <div className="space-y-2">
              <div className="text-[14px] font-semibold text-ink">
                {t.studio.platformFormat}
              </div>
              <div
                className="grid grid-cols-2 gap-1 rounded-xl bg-segment p-1"
                role="radiogroup"
                aria-label="Platform format"
              >
                {formatOptions.map((opt) => {
                  const active = format === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setFormat(opt.id)}
                      className={`min-h-[36px] rounded-lg px-2.5 py-1 text-[13px] font-medium transition ${
                        active
                          ? "bg-white text-ink shadow-sm"
                          : "text-muted hover:text-ink"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {format === "video_script" && (
              <div className="space-y-2 rounded-xl border border-hairline bg-canvas/50 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="studio-duration-input"
                    className="flex items-center gap-1.5 text-xs font-semibold text-ink"
                  >
                    <Clock className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                    {t.studio.durationLabel}
                  </label>
                  <div className="flex items-center gap-1">
                    {DURATION_PRESETS.map((sec) => {
                      const active = durationInput === String(sec);
                      return (
                        <button
                          key={sec}
                          type="button"
                          onClick={() =>
                            setDurationInput(active ? "" : String(sec))
                          }
                          aria-pressed={active}
                          className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition ${
                            active
                              ? "bg-rail text-white"
                              : "bg-white text-muted ring-1 ring-hairline hover:text-ink"
                          }`}
                        >
                          {sec}s
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="relative">
                  <input
                    id="studio-duration-input"
                    type="number"
                    min={5}
                    max={300}
                    inputMode="numeric"
                    value={durationInput}
                    onChange={(e) => setDurationInput(e.target.value)}
                    placeholder={t.studio.durationPlaceholder}
                    className="h-9 w-full rounded-lg border border-control bg-white pl-3 pr-14 text-sm text-ink placeholder:text-muted focus:border-rail"
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted">
                    {t.studio.durationUnit}
                  </span>
                </div>
              </div>
            )}

            {format === "carousel" && (
              <div className="space-y-2 rounded-xl border border-hairline bg-canvas/50 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="studio-slides-input"
                    className="text-xs font-semibold text-ink"
                  >
                    {t.studio.slidesLabel}
                  </label>
                  <div className="flex items-center gap-1">
                    {SLIDE_PRESETS.map((count) => {
                      const active = slideCount === count;
                      return (
                        <button
                          key={count}
                          type="button"
                          onClick={() => setSlideCount(count)}
                          aria-pressed={active}
                          className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition ${
                            active
                              ? "bg-rail text-white"
                              : "bg-white text-muted ring-1 ring-hairline hover:text-ink"
                          }`}
                        >
                          {count}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="relative">
                  <input
                    id="studio-slides-input"
                    type="number"
                    min={3}
                    max={20}
                    inputMode="numeric"
                    value={slideCount}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (!Number.isNaN(val)) {
                        setSlideCount(Math.max(3, Math.min(20, val)));
                      }
                    }}
                    className="h-9 w-full rounded-lg border border-control bg-white pl-3 pr-14 text-sm text-ink focus:border-rail"
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted">
                    {t.studio.slidesUnit}
                  </span>
                </div>
              </div>
            )}

            {isBilingual && (
              <div className="space-y-2">
                <div className="text-[14px] font-semibold text-ink">
                  {t.brandDna.copyOutputLanguage}
                </div>
                <div
                  className="grid grid-cols-2 rounded-xl bg-segment p-1"
                  role="group"
                  aria-label={t.brandDna.copyOutputLanguage}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedCopyLang("id")}
                    aria-pressed={effectiveCopyLang === "id"}
                    className={`min-h-[36px] rounded-lg px-3 py-1 text-[13px] font-medium transition ${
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
                    className={`min-h-[36px] rounded-lg px-3 py-1 text-[13px] font-medium transition ${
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

            <div className="space-y-2">
              <label
                htmlFor="studio-brief-input"
                className="block text-[14px] font-semibold text-ink"
              >
                {t.studio.campaignBrief}
              </label>
              <textarea
                id="studio-brief-input"
                rows={4}
                value={brief}
                onChange={(e) => setBrief(e.target.value)}
                placeholder={t.studio.briefPlaceholder}
                className="w-full rounded-lg border border-control bg-white px-3.5 py-2.5 text-[14px] leading-relaxed text-ink focus:border-rail"
              />
            </div>

            <div className="space-y-2.5 border-t border-hairline pt-4">
              <div className="flex items-center justify-between">
                <span className="text-[14px] font-semibold text-ink">
                  {t.studio.injectMessages}
                </span>
                <span className="font-mono text-xs text-muted">
                  {t.studio.selectedCount(selectedKeyMessages.length)}
                </span>
              </div>

              {activeKeyMessages.length === 0 ? (
                <p className="text-xs leading-relaxed text-muted">
                  {isGuest
                    ? uiLanguage === "id"
                      ? "Masuk dengan Google gratis untuk menambahkan pesan kunci & aturan glosarium."
                      : "Sign in with Google for free to add key messages and glossary rules."
                    : uiLanguage === "id"
                    ? "Belum ada pesan kunci di Glosarium. "
                    : "No key messages in Glossary yet. "}
                  {!isGuest && (
                    <Link
                      href="/glossary"
                      className="font-medium text-rail-ink hover:underline"
                    >
                      {uiLanguage === "id" ? "Tambah di Glosarium" : "Add in Glossary"}
                    </Link>
                  )}
                </p>
              ) : (
                <div className="space-y-2">
                  {activeKeyMessages.map((msg) => {
                    const checked = selectedMessageIds.includes(msg.id);
                    const checkboxId = `inject-msg-${msg.id}`;
                    return (
                      <label
                        key={msg.id}
                        htmlFor={checkboxId}
                        className={`flex items-start gap-3 rounded-xl border p-3 transition ${
                          checked
                            ? "border-rail bg-rail-soft/60"
                            : "border-hairline bg-canvas/50 hover:border-control hover:bg-white"
                        }`}
                      >
                        <input
                          id={checkboxId}
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleMessageId(msg.id)}
                          className="mt-1 h-4 w-4 rounded border-control accent-rail"
                        />
                        <span className="min-w-0">
                          <span className="block text-[13.5px] font-semibold text-ink">
                            {msg.title}
                          </span>
                          <span className="mt-0.5 line-clamp-2 block text-xs leading-relaxed text-muted">
                            {msg.detail}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={handleGenerate}
                disabled={isGenerating}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-rail px-4 text-sm font-medium text-white transition hover:bg-rail-hover disabled:opacity-60"
              >
                {isGenerating ? (
                  <>
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                    {t.studio.generatingBtn}
                  </>
                ) : (
                  <>
                    <PenLine className="h-4 w-4" aria-hidden="true" />
                    {t.studio.generateBtn}
                  </>
                )}
              </button>

              <div className="flex items-center justify-between text-xs text-muted">
                <span>
                  {activeGlossaryTerms.length} glossary,{" "}
                  {activeForbiddenWords.length} forbidden active
                </span>
                <span>
                  {isPro
                    ? t.nav.proUnlimited
                    : isGuest
                    ? t.nav.guestLeft(
                        remainingGenerations,
                        effectiveGenerationsLimit
                      )
                    : t.nav.freeLeft(
                        remainingGenerations,
                        effectiveGenerationsLimit
                      )}
                </span>
              </div>
            </div>

            {apiError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-900"
              >
                <p className="font-medium">{apiError}</p>
              </div>
            )}
          </div>
        </section>

        {/* RIGHT COLUMN */}
        <section
          aria-label="Generated content and guardrail scanner"
          className="space-y-4 lg:col-span-7"
        >
          {brandHistory.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-medium text-muted">Recent drafts:</span>
              {brandHistory.slice(0, 5).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setOutput(item.payload);
                    setCurrentSavedId(item.id);
                    setPreviousOutput(null);
                    setIgnoredViolationIds([]);
                    setIsEditingOutput(false);
                  }}
                  className="max-w-[220px] truncate rounded-full border border-hairline bg-white px-3 py-1 text-xs font-medium text-ink transition hover:border-rail hover:text-rail-ink"
                >
                  {item.payload.title}
                </button>
              ))}
            </div>
          )}

          {isGenerating ? (
            <div
              role="status"
              aria-live="polite"
              className="flex min-h-[420px] flex-col justify-center rounded-xl border border-hairline bg-white p-8"
            >
              <div className="mx-auto w-full max-w-md space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-rail-soft text-rail">
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                    </span>
                    <div>
                      <div className="text-sm font-semibold text-ink">
                        {t.studio.generatingBtn}
                      </div>
                      <div className="text-xs text-muted">
                        {t.studio.estimatedTime(estimatedInfo.range)}
                      </div>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-semibold text-rail-ink">
                    {elapsedSeconds}s
                  </span>
                </div>

                <div
                  className="h-2 w-full overflow-hidden rounded-full bg-segment"
                  role="progressbar"
                  aria-valuenow={generationProgress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Content generation progress"
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#0F5A5E] to-[#14B8A6] transition-all duration-700"
                    style={{ width: `${generationProgress}%` }}
                  />
                </div>

                <ul className="space-y-2.5 pt-1 text-xs">
                  {[
                    {
                      label: t.studio.generatingStage1,
                      done: elapsedSeconds >= 3,
                      active: elapsedSeconds < 3,
                    },
                    {
                      label: t.studio.generatingStage2,
                      done: elapsedSeconds >= Math.round(estimatedInfo.targetSec * 0.65),
                      active:
                        elapsedSeconds >= 3 &&
                        elapsedSeconds < Math.round(estimatedInfo.targetSec * 0.65),
                    },
                    {
                      label: t.studio.generatingStage3,
                      done: false,
                      active:
                        elapsedSeconds >= Math.round(estimatedInfo.targetSec * 0.65),
                    },
                  ].map((stage) => (
                    <li
                      key={stage.label}
                      className={`flex items-center gap-2.5 ${
                        stage.done
                          ? "text-ink"
                          : stage.active
                          ? "font-medium text-rail-ink"
                          : "text-muted/70"
                      }`}
                    >
                      {stage.done ? (
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 text-emerald-600"
                          aria-hidden="true"
                        />
                      ) : stage.active ? (
                        <Loader2
                          className="h-4 w-4 shrink-0 animate-spin text-rail"
                          aria-hidden="true"
                        />
                      ) : (
                        <span
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0 rounded-full border border-control"
                        />
                      )}
                      <span>{stage.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : !output ? (
            <div className="flex min-h-[420px] flex-col items-center justify-center rounded-xl border border-dashed border-control bg-white p-10 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rail-soft text-rail">
                <PenLine className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-base font-semibold text-ink">
                {t.studio.emptyTitle}
              </h2>
              <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted">
                {t.studio.emptyDesc}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {scanResult && (
                <div
                  role="status"
                  className={`rounded-xl border px-4 py-3.5 ${
                    isOutputCompliant
                      ? "border-emerald-200 bg-emerald-50"
                      : "border-red-200 bg-red-50"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      {isOutputCompliant ? (
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 text-emerald-700"
                          aria-hidden="true"
                        />
                      ) : (
                        <AlertTriangle
                          className="h-4 w-4 shrink-0 text-red-700"
                          aria-hidden="true"
                        />
                      )}
                      <span
                        className={`text-[13.5px] font-semibold ${
                          isOutputCompliant
                            ? "text-emerald-900"
                            : "text-red-900"
                        }`}
                      >
                        {isOutputCompliant
                          ? "100% Brand Compliant: 0 violations detected"
                          : `${activeViolationTotal} guardrail violation${
                              activeViolationTotal > 1 ? "s" : ""
                            } detected`}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {!isOutputCompliant && (
                        <button
                          type="button"
                          onClick={handleAutoFix}
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-rail px-3 text-xs font-medium text-white hover:bg-rail-hover"
                        >
                          <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Auto-fix
                        </button>
                      )}
                      {previousOutput && (
                        <button
                          type="button"
                          onClick={handleUndoAutoFix}
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-hairline bg-white px-3 text-xs font-medium text-ink hover:bg-subtle"
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          Undo
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setIsEditingOutput((v) => !v)}
                        aria-pressed={isEditingOutput}
                        className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition ${
                          isEditingOutput
                            ? "border-rail bg-rail-soft text-rail-ink"
                            : "border-hairline bg-white text-ink hover:bg-subtle"
                        }`}
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        {isEditingOutput ? "Done" : "Edit"}
                      </button>
                      <button
                        type="button"
                        onClick={handleCopyOutput}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-hairline bg-white px-3 text-xs font-medium text-ink hover:bg-subtle"
                      >
                        {copied ? (
                          <>
                            <Check
                              className="h-3.5 w-3.5 text-emerald-700"
                              aria-hidden="true"
                            />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            Copy
                          </>
                        )}
                      </button>
                      {currentSavedId && (
                        isGuest ? (
                          <button
                            type="button"
                            onClick={() => openUpgradeModal("guest_limit")}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-rail px-3 text-xs font-semibold text-white transition hover:bg-rail-hover"
                          >
                            <CalendarDays
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            {t.studio.openInCalendarBtn}
                            <ArrowUpRight
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </button>
                        ) : (
                          <Link
                            href={`/calendar/${currentSavedId}`}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-rail px-3 text-xs font-semibold text-white transition hover:bg-rail-hover"
                          >
                            <CalendarDays
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            {t.studio.openInCalendarBtn}
                            <ArrowUpRight
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </Link>
                        )
                      )}
                    </div>
                  </div>

                  {currentSavedId && (
                    <div className="mt-2.5 flex items-center gap-1.5 border-t border-hairline/70 pt-2.5 text-xs text-muted">
                      <Check
                        className="h-3.5 w-3.5 shrink-0 text-emerald-700"
                        aria-hidden="true"
                      />
                      <span>{t.studio.draftStatusBadge}</span>
                    </div>
                  )}

                  {!isOutputCompliant && (
                    <div className="mt-3 flex flex-wrap gap-1.5 border-t border-red-200/80 pt-3">
                      {violations.map((v) => (
                        <span
                          key={v.id}
                          className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-0.5 text-xs text-red-900 ring-1 ring-red-200"
                        >
                          <span className="font-medium">&ldquo;{v.term}&rdquo;</span>
                          <span className="text-red-700">×{v.count}</span>
                          {v.replacement && (
                            <span className="text-emerald-800">
                              &rarr; {v.replacement}
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => handleIgnoreViolation(v.id)}
                            className="ml-0.5 inline-flex items-center gap-0.5 rounded-full bg-subtle px-1.5 py-0.5 text-[11px] font-medium text-muted transition hover:text-ink"
                          >
                            <EyeOff className="h-2.5 w-2.5" aria-hidden="true" />
                            {t.checker.ignoreBtn}
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  {ignoredViolations.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-hairline/70 pt-3">
                      <span className="text-[11px] font-medium text-muted">
                        {t.checker.ignoredLabel}:
                      </span>
                      {ignoredViolations.map((v) => (
                        <span
                          key={v.id}
                          className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-0.5 text-xs text-muted ring-1 ring-hairline"
                        >
                          <span className="line-through">{v.term}</span>
                          <button
                            type="button"
                            onClick={() => handleRestoreViolation(v.id)}
                            className="font-medium text-ink hover:text-rail"
                          >
                            {t.checker.restoreBtn}
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-4 rounded-xl border border-hairline bg-white p-5 shadow-[0_1px_2px_rgba(24,24,27,0.03)]">
                <div className="flex items-center justify-between gap-2 border-b border-hairline pb-3">
                  <div className="min-w-0 flex-1">
                    {isEditingOutput ? (
                      <input
                        type="text"
                        aria-label="Edit output title"
                        value={output.title}
                        onChange={(e) =>
                          applyOutputUpdate({ ...output, title: e.target.value })
                        }
                        className="h-9 w-full rounded-lg border border-control bg-white px-3 text-base font-semibold text-ink focus:border-rail"
                      />
                    ) : (
                      <h2 className="text-lg font-semibold text-ink">
                        <HighlightedText
                          text={output.title}
                          violations={violations}
                        />
                      </h2>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {output.format === "video_script" && (
                      <div
                        role="group"
                        aria-label="Script view mode"
                        className="inline-flex rounded-lg bg-segment p-0.5"
                      >
                        <button
                          type="button"
                          onClick={() => setScriptViewMode("breakdown")}
                          aria-pressed={scriptViewMode === "breakdown"}
                          className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                            scriptViewMode === "breakdown"
                              ? "bg-white text-ink shadow-sm"
                              : "text-muted hover:text-ink"
                          }`}
                        >
                          {t.studio.viewBreakdown}
                        </button>
                        <button
                          type="button"
                          onClick={() => setScriptViewMode("full_text")}
                          aria-pressed={scriptViewMode === "full_text"}
                          className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                            scriptViewMode === "full_text"
                              ? "bg-white text-ink shadow-sm"
                              : "text-muted hover:text-ink"
                          }`}
                        >
                          {t.studio.viewFullText}
                        </button>
                      </div>
                    )}
                    {isEditingOutput && (
                      <span className="shrink-0 rounded-full bg-rail-soft px-2.5 py-1 text-xs font-medium text-rail-ink">
                        Live re-scan on
                      </span>
                    )}
                  </div>
                </div>

                {output.format === "video_script" &&
                  scriptViewMode === "full_text" && (
                    <div className="rounded-xl border border-hairline bg-canvas/50 p-5">
                      <div className="whitespace-pre-line text-[14.5px] leading-relaxed text-ink">
                        <HighlightedText
                          text={output.segments
                            .map((s) => s.audioVoiceover)
                            .filter(Boolean)
                            .join("\n\n")}
                          violations={violations}
                          onIgnoreViolation={handleIgnoreViolation}
                          ignoreLabel={t.checker.ignoreRuleBtn}
                          uiLanguage={uiLanguage}
                        />
                      </div>
                    </div>
                  )}

                {output.format === "video_script" &&
                  scriptViewMode === "breakdown" && (
                  <>
                    <div className="space-y-3 md:hidden">
                      {output.segments.map((seg, idx) => (
                        <div
                          key={idx}
                          className="space-y-2.5 rounded-xl border border-hairline bg-canvas p-4 text-[13.5px]"
                        >
                          {isEditingOutput ? (
                            <div className="grid grid-cols-2 gap-2">
                              <input
                                type="text"
                                aria-label={`Segment ${idx + 1} timestamp`}
                                value={seg.timecode ?? ""}
                                onChange={(e) => {
                                  const next = [...output.segments];
                                  next[idx] = {
                                    ...seg,
                                    timecode: e.target.value,
                                  };
                                  applyOutputUpdate({
                                    ...output,
                                    segments: next,
                                  });
                                }}
                                placeholder={t.studio.timestampPlaceholder}
                                className="h-8 rounded-lg border border-control bg-white px-2.5 font-mono text-xs text-ink focus:border-rail"
                              />
                              <div className="flex items-center gap-1">
                                <input
                                  type="text"
                                  aria-label={`Segment ${idx + 1} beat`}
                                  value={seg.section}
                                  onChange={(e) => {
                                    const next = [...output.segments];
                                    next[idx] = {
                                      ...seg,
                                      section: e.target.value,
                                    };
                                    applyOutputUpdate({
                                      ...output,
                                      segments: next,
                                    });
                                  }}
                                  placeholder={t.studio.beatPlaceholder}
                                  className="h-8 w-full rounded-lg border border-control bg-white px-2.5 text-xs font-semibold text-ink focus:border-rail"
                                />
                                {output.segments.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setPendingDeleteBeat({
                                        idx,
                                        label: seg.section || `Beat ${idx + 1}`,
                                      })
                                    }
                                    aria-label={`Remove segment ${idx + 1}`}
                                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-red-50 hover:text-red-700"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                )}
                              </div>
                            </div>
                          ) : (
                            <div className="flex flex-wrap items-center gap-2">
                              {seg.timecode && (
                                <span className="rounded-md bg-rail-soft px-2 py-0.5 font-mono text-[11px] font-semibold text-rail-ink">
                                  {seg.timecode}
                                </span>
                              )}
                              <span className="font-semibold text-ink">
                                {seg.section}
                              </span>
                            </div>
                          )}
                          <div>
                            <div className="text-xs font-medium text-muted">
                              Visual cue
                            </div>
                            {isEditingOutput ? (
                              <textarea
                                rows={2}
                                aria-label={`${seg.section} visual cue`}
                                value={seg.visualCue}
                                onChange={(e) => {
                                  const next = [...output.segments];
                                  next[idx] = {
                                    ...seg,
                                    visualCue: e.target.value,
                                  };
                                  applyOutputUpdate({ ...output, segments: next });
                                }}
                                className="mt-1 w-full rounded-lg border border-control bg-white p-2.5 text-sm text-ink"
                              />
                            ) : (
                              <p className="mt-0.5 leading-relaxed text-muted">
                                <HighlightedText
                                  text={seg.visualCue}
                                  violations={violations}
                                  onIgnoreViolation={handleIgnoreViolation}
                                  ignoreLabel={t.checker.ignoreRuleBtn}
                                  uiLanguage={uiLanguage}
                                />
                              </p>
                            )}
                          </div>
                          <div>
                            <div className="text-xs font-medium text-muted">
                              Audio / Voiceover
                            </div>
                            {isEditingOutput ? (
                              <textarea
                                rows={3}
                                aria-label={`${seg.section} audio voiceover`}
                                value={seg.audioVoiceover}
                                onChange={(e) => {
                                  const next = [...output.segments];
                                  next[idx] = {
                                    ...seg,
                                    audioVoiceover: e.target.value,
                                  };
                                  applyOutputUpdate({ ...output, segments: next });
                                }}
                                className="mt-1 w-full rounded-lg border border-control bg-white p-2.5 text-sm text-ink"
                              />
                            ) : (
                              <p className="mt-0.5 leading-relaxed text-ink">
                                <HighlightedText
                                  text={seg.audioVoiceover}
                                  violations={violations}
                                  onIgnoreViolation={handleIgnoreViolation}
                                  ignoreLabel={t.checker.ignoreRuleBtn}
                                  uiLanguage={uiLanguage}
                                />
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="hidden rounded-xl border border-hairline md:block">
                      <table className="w-full border-collapse text-left text-[13.5px]">
                        <thead>
                          <tr className="border-b border-hairline bg-subtle/60 text-xs font-medium text-muted">
                            <th className="w-40 rounded-tl-xl px-4 py-3">
                              Time &amp; beat
                            </th>
                            <th className="px-4 py-3">Visual cue</th>
                            <th className="rounded-tr-xl px-4 py-3">
                              Audio / Voiceover
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-hairline bg-white">
                          {output.segments.map((seg, idx) => (
                            <tr key={idx} className="align-top">
                              <td className="px-4 py-4">
                                {isEditingOutput ? (
                                  <div className="space-y-1.5">
                                    <input
                                      type="text"
                                      aria-label={`Segment ${idx + 1} timestamp`}
                                      value={seg.timecode ?? ""}
                                      onChange={(e) => {
                                        const next = [...output.segments];
                                        next[idx] = {
                                          ...seg,
                                          timecode: e.target.value,
                                        };
                                        applyOutputUpdate({
                                          ...output,
                                          segments: next,
                                        });
                                      }}
                                      placeholder={t.studio.timestampPlaceholder}
                                      className="h-8 w-full rounded-lg border border-control bg-white px-2 font-mono text-xs text-ink focus:border-rail"
                                    />
                                    <div className="flex items-center gap-1">
                                      <input
                                        type="text"
                                        aria-label={`Segment ${idx + 1} beat`}
                                        value={seg.section}
                                        onChange={(e) => {
                                          const next = [...output.segments];
                                          next[idx] = {
                                            ...seg,
                                            section: e.target.value,
                                          };
                                          applyOutputUpdate({
                                            ...output,
                                            segments: next,
                                          });
                                        }}
                                        placeholder={t.studio.beatPlaceholder}
                                        className="h-8 w-full rounded-lg border border-control bg-white px-2 text-xs font-semibold text-ink focus:border-rail"
                                      />
                                      {output.segments.length > 1 && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setPendingDeleteBeat({
                                              idx,
                                              label:
                                                seg.section ||
                                                `Beat ${idx + 1}`,
                                            })
                                          }
                                          aria-label={`Remove segment ${idx + 1}`}
                                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-red-50 hover:text-red-700"
                                        >
                                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                ) : (
                                  <>
                                    {seg.timecode && (
                                      <div className="mb-1 inline-block rounded-md bg-rail-soft px-2 py-0.5 font-mono text-[11px] font-semibold text-rail-ink">
                                        {seg.timecode}
                                      </div>
                                    )}
                                    <div className="font-semibold text-ink">
                                      {seg.section}
                                    </div>
                                  </>
                                )}
                              </td>
                              <td className="px-4 py-4 leading-relaxed text-muted">
                                {isEditingOutput ? (
                                  <textarea
                                    rows={3}
                                    aria-label={`${seg.section} visual cue`}
                                    value={seg.visualCue}
                                    onChange={(e) => {
                                      const next = [...output.segments];
                                      next[idx] = {
                                        ...seg,
                                        visualCue: e.target.value,
                                      };
                                      applyOutputUpdate({ ...output, segments: next });
                                    }}
                                    className="w-full rounded-lg border border-control bg-white p-2 text-sm text-ink"
                                  />
                                ) : (
                                  <HighlightedText
                                    text={seg.visualCue}
                                    violations={violations}
                                    onIgnoreViolation={handleIgnoreViolation}
                                    ignoreLabel={t.checker.ignoreRuleBtn}
                                    uiLanguage={uiLanguage}
                                  />
                                )}
                              </td>
                              <td className="px-4 py-4 leading-relaxed text-ink">
                                {isEditingOutput ? (
                                  <textarea
                                    rows={3}
                                    aria-label={`${seg.section} audio voiceover`}
                                    value={seg.audioVoiceover}
                                    onChange={(e) => {
                                      const next = [...output.segments];
                                      next[idx] = {
                                        ...seg,
                                        audioVoiceover: e.target.value,
                                      };
                                      applyOutputUpdate({ ...output, segments: next });
                                    }}
                                    className="w-full rounded-lg border border-control bg-white p-2 text-sm text-ink"
                                  />
                                ) : (
                                  <HighlightedText
                                    text={seg.audioVoiceover}
                                    violations={violations}
                                    onIgnoreViolation={handleIgnoreViolation}
                                    ignoreLabel={t.checker.ignoreRuleBtn}
                                    uiLanguage={uiLanguage}
                                  />
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {isEditingOutput && (
                      <button
                        type="button"
                        onClick={() => {
                          applyOutputUpdate({
                            ...output,
                            segments: [
                              ...output.segments,
                              {
                                timecode: "",
                                section: `Beat ${output.segments.length + 1}`,
                                visualCue: "",
                                audioVoiceover: "",
                              },
                            ],
                          });
                        }}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-dashed border-control bg-white px-3.5 text-xs font-medium text-ink transition hover:border-rail hover:text-rail-ink"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        {t.studio.addBeatBtn}
                      </button>
                    )}
                  </>
                )}

                {output.format === "carousel" && (
                  <div className="space-y-4">
                    <div className="grid gap-3.5 sm:grid-cols-2">
                      {output.slides.map((slide, idx) => (
                        <div
                          key={slide.slideNumber}
                          className="flex flex-col justify-between rounded-xl border border-hairline bg-canvas/50 p-4"
                        >
                          <div>
                            <div className="text-xs font-medium text-muted">
                              {slide.role}
                            </div>
                            {isEditingOutput ? (
                              <div className="mt-2 space-y-2">
                                <input
                                  type="text"
                                  aria-label={`Slide ${slide.slideNumber} headline`}
                                  value={slide.headline}
                                  onChange={(e) => {
                                    const next = [...output.slides];
                                    next[idx] = {
                                      ...slide,
                                      headline: e.target.value,
                                    };
                                    applyOutputUpdate({ ...output, slides: next });
                                  }}
                                  className="h-9 w-full rounded-lg border border-control bg-white px-2.5 text-sm font-semibold text-ink"
                                />
                                <textarea
                                  rows={2}
                                  aria-label={`Slide ${slide.slideNumber} body`}
                                  value={slide.body}
                                  onChange={(e) => {
                                    const next = [...output.slides];
                                    next[idx] = {
                                      ...slide,
                                      body: e.target.value,
                                    };
                                    applyOutputUpdate({ ...output, slides: next });
                                  }}
                                  className="w-full rounded-lg border border-control bg-white p-2 text-sm text-ink"
                                />
                              </div>
                            ) : (
                              <>
                                <h3 className="mt-1.5 text-[14.5px] font-semibold text-ink">
                                  <HighlightedText
                                    text={slide.headline}
                                    violations={violations}
                                  />
                                </h3>
                                <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink">
                                  <HighlightedText
                                    text={slide.body}
                                    violations={violations}
                                  />
                                </p>
                              </>
                            )}
                          </div>
                          <div className="mt-3 border-t border-hairline pt-2.5 text-xs text-muted">
                            Visual:{" "}
                            <HighlightedText
                              text={slide.visualDirection}
                              violations={violations}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    {output.caption && (
                      <div className="rounded-xl border border-hairline bg-canvas/50 p-4">
                        <div className="text-xs font-semibold text-muted">
                          Caption
                        </div>
                        {isEditingOutput ? (
                          <textarea
                            rows={3}
                            aria-label="Carousel caption"
                            value={output.caption}
                            onChange={(e) =>
                              applyOutputUpdate({ ...output, caption: e.target.value })
                            }
                            className="mt-2 w-full rounded-lg border border-control bg-white p-2.5 text-sm text-ink"
                          />
                        ) : (
                          <p className="mt-1.5 whitespace-pre-line text-[13.5px] leading-relaxed text-ink">
                            <HighlightedText
                              text={output.caption}
                              violations={violations}
                            />
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {output.format === "single_post" && (
                  <div className="space-y-4">
                    <div className="rounded-xl border border-hairline bg-canvas/50 p-4">
                      <div className="text-xs font-semibold text-muted">
                        Primary copy
                      </div>
                      {isEditingOutput ? (
                        <textarea
                          rows={6}
                          aria-label="Primary post copy"
                          value={output.post.mainCopy}
                          onChange={(e) =>
                            applyOutputUpdate({
                              ...output,
                              post: {
                                ...output.post,
                                mainCopy: e.target.value,
                              },
                            })
                          }
                          className="mt-2 w-full rounded-lg border border-control bg-white p-3 text-sm leading-relaxed text-ink"
                        />
                      ) : (
                        <p className="mt-2 whitespace-pre-line text-[14.5px] leading-relaxed text-ink">
                          <HighlightedText
                            text={output.post.mainCopy}
                            violations={violations}
                          />
                        </p>
                      )}
                      {output.post.hashtags.length > 0 && (
                        <div className="mt-3.5 flex flex-wrap gap-1.5">
                          {output.post.hashtags.map((tag, idx) => (
                            <span
                              key={idx}
                              className="rounded-full bg-white px-2.5 py-0.5 font-mono text-xs text-muted ring-1 ring-hairline"
                            >
                              <HighlightedText
                                text={tag}
                                violations={violations}
                              />
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="divide-y divide-hairline rounded-xl border border-hairline bg-white">
                      <div className="bg-subtle/60 px-4 py-2.5 text-xs font-semibold text-muted">
                        Alternative hooks
                      </div>
                      {output.post.alternativeHooks.map((hook, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-3 px-4 py-3 text-[13.5px] text-ink"
                        >
                          <span className="font-mono text-xs text-muted">
                            0{idx + 1}
                          </span>
                          {isEditingOutput ? (
                            <input
                              type="text"
                              aria-label={`Alternative hook ${idx + 1}`}
                              value={hook}
                              onChange={(e) => {
                                const hooks: [string, string] = [
                                  ...output.post.alternativeHooks,
                                ] as [string, string];
                                hooks[idx] = e.target.value;
                                applyOutputUpdate({
                                  ...output,
                                  post: {
                                    ...output.post,
                                    alternativeHooks: hooks,
                                  },
                                });
                              }}
                              className="h-8 w-full rounded-lg border border-control bg-white px-2.5 text-sm text-ink"
                            />
                          ) : (
                            <span className="leading-relaxed">
                              <HighlightedText
                                text={hook}
                                violations={violations}
                              />
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {output.format === "caption" && (
                  <div className="space-y-4">
                    <div className="space-y-4 rounded-xl border border-hairline bg-canvas/50 p-4">
                      <div>
                        <div className="text-xs font-semibold text-muted">
                          {t.studio.captionHook}
                        </div>
                        {isEditingOutput ? (
                          <textarea
                            rows={2}
                            aria-label={t.studio.captionHook}
                            value={output.caption.hook}
                            onChange={(e) =>
                              applyOutputUpdate({
                                ...output,
                                caption: {
                                  ...output.caption,
                                  hook: e.target.value,
                                },
                              })
                            }
                            className="mt-1.5 w-full rounded-lg border border-control bg-white p-2.5 text-sm font-medium text-ink"
                          />
                        ) : (
                          <p className="mt-1.5 text-[15px] font-semibold leading-relaxed text-ink">
                            <HighlightedText
                              text={output.caption.hook}
                              violations={violations}
                              onIgnoreViolation={handleIgnoreViolation}
                              ignoreLabel={t.checker.ignoreRuleBtn}
                              uiLanguage={uiLanguage}
                            />
                          </p>
                        )}
                      </div>

                      <div className="border-t border-hairline pt-3.5">
                        <div className="text-xs font-semibold text-muted">
                          {t.studio.captionBody}
                        </div>
                        {isEditingOutput ? (
                          <textarea
                            rows={5}
                            aria-label={t.studio.captionBody}
                            value={output.caption.body}
                            onChange={(e) =>
                              applyOutputUpdate({
                                ...output,
                                caption: {
                                  ...output.caption,
                                  body: e.target.value,
                                },
                              })
                            }
                            className="mt-1.5 w-full rounded-lg border border-control bg-white p-2.5 text-sm leading-relaxed text-ink"
                          />
                        ) : (
                          <p className="mt-1.5 whitespace-pre-line text-[14px] leading-relaxed text-ink">
                            <HighlightedText
                              text={output.caption.body}
                              violations={violations}
                              onIgnoreViolation={handleIgnoreViolation}
                              ignoreLabel={t.checker.ignoreRuleBtn}
                              uiLanguage={uiLanguage}
                            />
                          </p>
                        )}
                      </div>

                      <div className="border-t border-hairline pt-3.5">
                        <div className="text-xs font-semibold text-muted">
                          {t.studio.captionCta}
                        </div>
                        {isEditingOutput ? (
                          <input
                            type="text"
                            aria-label={t.studio.captionCta}
                            value={output.caption.cta}
                            onChange={(e) =>
                              applyOutputUpdate({
                                ...output,
                                caption: {
                                  ...output.caption,
                                  cta: e.target.value,
                                },
                              })
                            }
                            className="mt-1.5 h-9 w-full rounded-lg border border-control bg-white px-3 text-sm text-ink"
                          />
                        ) : (
                          <p className="mt-1.5 text-[14px] font-medium leading-relaxed text-rail-ink">
                            <HighlightedText
                              text={output.caption.cta}
                              violations={violations}
                              onIgnoreViolation={handleIgnoreViolation}
                              ignoreLabel={t.checker.ignoreRuleBtn}
                              uiLanguage={uiLanguage}
                            />
                          </p>
                        )}
                      </div>

                      {output.caption.hashtags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 border-t border-hairline pt-3.5">
                          {output.caption.hashtags.map((tag, idx) => (
                            <span
                              key={idx}
                              className="rounded-full bg-white px-2.5 py-0.5 font-mono text-xs text-muted ring-1 ring-hairline"
                            >
                              <HighlightedText
                                text={tag}
                                violations={violations}
                                onIgnoreViolation={handleIgnoreViolation}
                                ignoreLabel={t.checker.ignoreRuleBtn}
                                uiLanguage={uiLanguage}
                              />
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      </div>

      <ConfirmDialog
        open={pendingDeleteBeat !== null}
        title={
          uiLanguage === "id" ? "Hapus segmen video?" : "Delete video beat?"
        }
        description={
          pendingDeleteBeat
            ? uiLanguage === "id"
              ? `Segmen "${pendingDeleteBeat.label}" akan dihapus dari naskah video ini.`
              : `"${pendingDeleteBeat.label}" will be removed from this video script.`
            : ""
        }
        confirmLabel={uiLanguage === "id" ? "Hapus" : "Delete"}
        cancelLabel={t.modals.cancel}
        onConfirm={() => {
          if (pendingDeleteBeat && output?.format === "video_script") {
            applyOutputUpdate({
              ...output,
              segments: output.segments.filter(
                (_, i) => i !== pendingDeleteBeat.idx
              ),
            });
          }
          setPendingDeleteBeat(null);
        }}
        onCancel={() => setPendingDeleteBeat(null)}
      />
    </div>
  );
}
