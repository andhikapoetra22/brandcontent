"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  EyeOff,
  Plus,
  Save,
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
  ContentStatus,
  CopyLanguage,
  GeneratedContent,
  GeneratedPayload,
} from "@/types/brandrail";

const CHANNEL_OPTIONS = [
  "Instagram",
  "TikTok",
  "LinkedIn",
  "YouTube Shorts",
  "Other",
];

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function createEmptyPayload(format: ContentFormat, title = ""): GeneratedPayload {
  if (format === "video_script") {
    return {
      format: "video_script",
      title,
      segments: [
        {
          timecode: "00:00 - 00:05",
          section: "Hook",
          visualCue: "",
          audioVoiceover: "",
        },
        {
          timecode: "00:05 - 00:22",
          section: "Body",
          visualCue: "",
          audioVoiceover: "",
        },
        {
          timecode: "00:22 - 00:30",
          section: "CTA",
          visualCue: "",
          audioVoiceover: "",
        },
      ],
    };
  }
  if (format === "carousel") {
    return {
      format: "carousel",
      title,
      caption: "",
      slides: [
        {
          slideNumber: 1,
          role: "Slide 1: Cover",
          headline: "",
          body: "",
          visualDirection: "",
        },
        {
          slideNumber: 2,
          role: "Slide 2: Core point",
          headline: "",
          body: "",
          visualDirection: "",
        },
        {
          slideNumber: 3,
          role: "Slide 3: Summary & CTA",
          headline: "",
          body: "",
          visualDirection: "",
        },
      ],
    };
  }
  if (format === "caption") {
    return {
      format: "caption",
      title,
      caption: {
        hook: "",
        body: "",
        cta: "",
        hashtags: [],
      },
    };
  }
  return {
    format: "single_post",
    title,
    post: {
      mainCopy: "",
      alternativeHooks: ["", ""],
      hashtags: [],
    },
  };
}

function parseHashtags(raw: string): string[] {
  return raw
    .split(/[\s,]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((tag) => (tag.startsWith("#") ? tag : `#${tag}`));
}

interface CalendarContentEditorProps {
  mode: "create" | "edit";
  itemId?: string;
  initialDate?: string;
}

export function CalendarContentEditor({
  mode,
  itemId,
  initialDate,
}: CalendarContentEditorProps) {
  const router = useRouter();
  const {
    activeBrand,
    brandHistory,
    brandGlossaryTerms,
    brandForbiddenWords,
    saveGeneratedContent,
    deleteGeneratedContent,
    uiLanguage,
    t,
  } = useBrandRail();

  const existingItem = useMemo(
    () =>
      mode === "edit" && itemId
        ? brandHistory.find((item) => item.id === itemId) ?? null
        : null,
    [mode, itemId, brandHistory]
  );

  const defaultLang: CopyLanguage =
    activeBrand.primaryLanguage === "en" ? "en" : "id";

  const [format, setFormat] = useState<ContentFormat>(
    () => existingItem?.format ?? "single_post"
  );
  const [payload, setPayload] = useState<GeneratedPayload>(() =>
    existingItem
      ? JSON.parse(JSON.stringify(existingItem.payload))
      : createEmptyPayload("single_post")
  );
  const [scheduledDate, setScheduledDate] = useState<string>(
    () =>
      existingItem?.scheduledDate ||
      (initialDate && /^\d{4}-\d{2}-\d{2}$/.test(initialDate)
        ? initialDate
        : getTodayDateString())
  );
  const [status, setStatus] = useState<ContentStatus>(
    () => existingItem?.status ?? "draft"
  );
  const [channel, setChannel] = useState<string>(
    () => existingItem?.channel ?? "Instagram"
  );
  const [copyLang, setCopyLang] = useState<CopyLanguage>(
    () => existingItem?.language ?? defaultLang
  );
  const [hashtagsRaw, setHashtagsRaw] = useState<string>(() => {
    const p = existingItem?.payload;
    if (p?.format === "single_post") return p.post.hashtags.join(" ");
    if (p?.format === "caption") return p.caption.hashtags.join(" ");
    return "";
  });

  const [scriptViewMode, setScriptViewMode] = useState<
    "breakdown" | "full_text"
  >("breakdown");
  const [ignoredViolationIds, setIgnoredViolationIds] = useState<string[]>([]);
  const [savedNotice, setSavedNotice] = useState(false);
  const [copied, setCopied] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<
    | { type: "item" }
    | { type: "beat"; idx: number; label: string }
    | { type: "slide"; idx: number }
    | null
  >(null);
  const [hydratedId, setHydratedId] = useState<string | null>(
    existingItem?.id ?? null
  );

  // Hydrate when localStorage loads existing item asynchronously
  useEffect(() => {
    if (mode !== "edit" || !existingItem || hydratedId === existingItem.id) {
      return;
    }
    setFormat(existingItem.format);
    setPayload(JSON.parse(JSON.stringify(existingItem.payload)));
    setScheduledDate(
      existingItem.scheduledDate || existingItem.createdAt.slice(0, 10)
    );
    setStatus(existingItem.status ?? "draft");
    setChannel(existingItem.channel ?? "Instagram");
    setCopyLang(existingItem.language ?? defaultLang);
    if (existingItem.payload.format === "single_post") {
      setHashtagsRaw(existingItem.payload.post.hashtags.join(" "));
    } else if (existingItem.payload.format === "caption") {
      setHashtagsRaw(existingItem.payload.caption.hashtags.join(" "));
    } else {
      setHashtagsRaw("");
    }
    setHydratedId(existingItem.id);
  }, [mode, existingItem, hydratedId, defaultLang]);

  const isBilingual = activeBrand.primaryLanguage === "both";
  const effectiveLang: CopyLanguage = isBilingual ? copyLang : defaultLang;

  const activeGlossaryTerms = useMemo(
    () =>
      isBilingual
        ? brandGlossaryTerms.filter(
            (g) => (g.language ?? "id") === effectiveLang
          )
        : brandGlossaryTerms,
    [brandGlossaryTerms, isBilingual, effectiveLang]
  );

  const activeForbiddenWords = useMemo(
    () =>
      isBilingual
        ? brandForbiddenWords.filter(
            (f) => (f.language ?? "id") === effectiveLang
          )
        : brandForbiddenWords,
    [brandForbiddenWords, isBilingual, effectiveLang]
  );

  const rawScan = useMemo(
    () =>
      scanPayloadForViolations(
        payload,
        activeGlossaryTerms,
        activeForbiddenWords
      ),
    [payload, activeGlossaryTerms, activeForbiddenWords]
  );

  const violations = rawScan.violations.filter(
    (v) => !ignoredViolationIds.includes(v.id)
  );
  const activeViolationTotal = violations.reduce((sum, v) => sum + v.count, 0);
  const isCompliant = activeViolationTotal === 0;

  if (mode === "edit" && !existingItem) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-hairline bg-white p-8 text-center">
        <h1 className="text-lg font-semibold text-ink">
          {t.calendar.notFoundTitle}
        </h1>
        <p className="mt-1.5 text-sm text-muted">{t.calendar.notFoundDesc}</p>
        <Link
          href="/calendar"
          className="mt-5 inline-flex h-10 items-center gap-1.5 rounded-xl bg-rail px-4 text-xs font-semibold text-white transition hover:bg-rail-hover"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          {t.calendar.backToCalendar}
        </Link>
      </div>
    );
  }

  const handleFormatChange = (nextFormat: ContentFormat) => {
    if (nextFormat === format) return;
    setFormat(nextFormat);
    setPayload(createEmptyPayload(nextFormat, payload.title));
    setHashtagsRaw("");
  };

  const handleSave = (e?: React.FormEvent) => {
    e?.preventDefault();
    const resolvedTitle =
      payload.title.trim() ||
      (uiLanguage === "id" ? "Draf tanpa judul" : "Untitled draft");

    let finalPayload: GeneratedPayload = { ...payload, title: resolvedTitle };
    if (finalPayload.format === "single_post") {
      finalPayload = {
        ...finalPayload,
        post: {
          ...finalPayload.post,
          hashtags: parseHashtags(hashtagsRaw),
        },
      };
    } else if (finalPayload.format === "caption") {
      finalPayload = {
        ...finalPayload,
        caption: {
          ...finalPayload.caption,
          hashtags: parseHashtags(hashtagsRaw),
        },
      };
    }

    const targetId = existingItem?.id || `cal-${Date.now()}`;
    const itemToSave: GeneratedContent = {
      id: targetId,
      brandId: activeBrand.id,
      format: finalPayload.format,
      brief: existingItem?.brief || resolvedTitle,
      injectedMessageIds: existingItem?.injectedMessageIds ?? [],
      payload: finalPayload,
      scheduledDate: scheduledDate || getTodayDateString(),
      status: mode === "create" ? status || "draft" : status,
      channel,
      language: effectiveLang,
      createdAt: existingItem?.createdAt || new Date().toISOString(),
    };

    saveGeneratedContent(itemToSave);
    setPayload(finalPayload);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);

    if (mode === "create") {
      router.replace(`/calendar/${targetId}`);
    }
  };

  const handleAutoFix = () => {
    const fixed = autoFixPayload(
      payload,
      activeGlossaryTerms,
      activeForbiddenWords,
      ignoredViolationIds
    );
    setPayload(fixed);
  };

  const handleCopyAll = async () => {
    const text = extractPayloadStrings(payload).join("\n\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleConfirmDelete = () => {
    if (!pendingDelete) return;
    if (pendingDelete.type === "item") {
      if (existingItem) {
        deleteGeneratedContent(existingItem.id);
        router.push("/calendar");
      }
    } else if (
      pendingDelete.type === "beat" &&
      payload.format === "video_script"
    ) {
      setPayload({
        ...payload,
        segments: payload.segments.filter((_, i) => i !== pendingDelete.idx),
      });
    } else if (
      pendingDelete.type === "slide" &&
      payload.format === "carousel"
    ) {
      setPayload({
        ...payload,
        slides: payload.slides
          .filter((_, i) => i !== pendingDelete.idx)
          .map((s, newIdx) => ({
            ...s,
            slideNumber: newIdx + 1,
          })),
      });
    }
    setPendingDelete(null);
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/calendar"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            {t.calendar.backToCalendar}
          </Link>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">
            {mode === "create"
              ? t.calendar.newContentTitle
              : t.calendar.editContentTitle}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {savedNotice && (
            <span
              role="status"
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-800"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              {t.calendar.savedChangesNotice}
            </span>
          )}
          <button
            type="button"
            onClick={handleCopyAll}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-hairline bg-white px-3 text-xs font-medium text-ink transition hover:bg-subtle"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
            )}
            {copied ? t.brandDna.copied : t.calendar.copyText}
          </button>
          {existingItem && (
            <button
              type="button"
              onClick={() => setPendingDelete({ type: "item" })}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 text-xs font-medium text-red-700 transition hover:bg-red-50"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              {t.calendar.deleteItem}
            </button>
          )}
          <button
            type="submit"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-rail px-4 text-xs font-semibold text-white transition hover:bg-rail-hover"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            {t.calendar.saveChangesBtn}
          </button>
        </div>
      </div>

      {/* Metadata & Title Card */}
      <section className="space-y-4 rounded-xl border border-hairline bg-white p-5">
        <div>
          <label
            htmlFor="calendar-editor-title"
            className="mb-1.5 block text-xs font-medium text-muted"
          >
            {t.calendar.titleLabel}
          </label>
          <input
            id="calendar-editor-title"
            type="text"
            required
            value={payload.title}
            onChange={(e) => setPayload({ ...payload, title: e.target.value })}
            placeholder={t.calendar.titlePlaceholder}
            className="h-11 w-full rounded-lg border border-control bg-white px-3.5 text-base font-semibold text-ink placeholder:font-normal placeholder:text-muted focus:border-rail"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label
              htmlFor="calendar-editor-format"
              className="mb-1 block text-xs font-medium text-muted"
            >
              {t.calendar.formatLabel}
            </label>
            <select
              id="calendar-editor-format"
              value={format}
              disabled={mode === "edit"}
              onChange={(e) =>
                handleFormatChange(e.target.value as ContentFormat)
              }
              className="h-9 w-full rounded-lg border border-control bg-white px-3 text-xs font-medium text-ink focus:border-rail disabled:bg-subtle disabled:text-muted"
            >
              <option value="video_script">{t.studio.formatVideo}</option>
              <option value="carousel">{t.studio.formatCarousel}</option>
              <option value="single_post">{t.studio.formatSinglePost}</option>
              <option value="caption">{t.studio.formatCaption}</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="calendar-editor-date"
              className="mb-1 block text-xs font-medium text-muted"
            >
              {t.calendar.dateLabel}
            </label>
            <input
              id="calendar-editor-date"
              type="date"
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
              className="h-9 w-full rounded-lg border border-control bg-white px-3 text-xs font-medium text-ink focus:border-rail"
            />
          </div>

          <div>
            <label
              htmlFor="calendar-editor-status"
              className="mb-1 block text-xs font-medium text-muted"
            >
              {t.calendar.statusFieldLabel}
            </label>
            <select
              id="calendar-editor-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as ContentStatus)}
              className="h-9 w-full rounded-lg border border-control bg-white px-3 text-xs font-medium text-ink focus:border-rail"
            >
              <option value="draft">{t.calendar.statusDraft}</option>
              <option value="scheduled">{t.calendar.statusScheduled}</option>
              <option value="published">{t.calendar.statusPublished}</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="calendar-editor-channel"
              className="mb-1 block text-xs font-medium text-muted"
            >
              {t.calendar.channelFieldLabel}
            </label>
            <select
              id="calendar-editor-channel"
              value={channel}
              onChange={(e) => setChannel(e.target.value)}
              className="h-9 w-full rounded-lg border border-control bg-white px-3 text-xs font-medium text-ink focus:border-rail"
            >
              {CHANNEL_OPTIONS.map((ch) => (
                <option key={ch} value={ch}>
                  {ch}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isBilingual && (
          <div className="flex items-center gap-3 border-t border-hairline pt-3">
            <span className="text-xs font-medium text-muted">
              {t.brandDna.copyOutputLanguage}:
            </span>
            <div className="inline-flex rounded-lg bg-segment p-0.5">
              <button
                type="button"
                onClick={() => setCopyLang("id")}
                aria-pressed={copyLang === "id"}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                  copyLang === "id"
                    ? "bg-white text-ink shadow-sm"
                    : "text-muted hover:text-ink"
                }`}
              >
                {t.brandDna.langIndonesian}
              </button>
              <button
                type="button"
                onClick={() => setCopyLang("en")}
                aria-pressed={copyLang === "en"}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                  copyLang === "en"
                    ? "bg-white text-ink shadow-sm"
                    : "text-muted hover:text-ink"
                }`}
              >
                {t.brandDna.langEnglish}
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Live Guardrail Bar */}
      <div
        role="status"
        className={`rounded-xl border px-4 py-3 ${
          isCompliant
            ? "border-emerald-200 bg-emerald-50/70"
            : "border-red-200 bg-red-50/80"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold">
            {isCompliant ? (
              <>
                <CheckCircle2
                  className="h-4 w-4 text-emerald-700"
                  aria-hidden="true"
                />
                <span className="text-emerald-900">
                  {t.checker.guardrailPass}
                </span>
              </>
            ) : (
              <>
                <AlertTriangle
                  className="h-4 w-4 text-red-700"
                  aria-hidden="true"
                />
                <span className="text-red-900">
                  {t.checker.guardrailFail(activeViolationTotal)}
                </span>
              </>
            )}
          </div>

          {!isCompliant && (
            <button
              type="button"
              onClick={handleAutoFix}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-rail px-3 text-xs font-semibold text-white hover:bg-rail-hover"
            >
              <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
              {t.checker.autoFixBtn}
            </button>
          )}
        </div>

        {!isCompliant && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {violations.map((v) => (
              <span
                key={v.id}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-0.5 text-xs text-red-900 ring-1 ring-red-200"
              >
                <span className="font-medium">&ldquo;{v.term}&rdquo;</span>
                {v.replacement && (
                  <span className="text-emerald-800">
                    &rarr; {v.replacement}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() =>
                    setIgnoredViolationIds((prev) => [...prev, v.id])
                  }
                  className="inline-flex items-center gap-0.5 rounded-full bg-subtle px-1.5 py-0.5 text-[11px] text-muted hover:text-ink"
                >
                  <EyeOff className="h-2.5 w-2.5" aria-hidden="true" />
                  {t.checker.ignoreBtn}
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Format-Specific Full-Page Editor */}
      <section className="space-y-4 rounded-xl border border-hairline bg-white p-5">
        {payload.format === "video_script" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-semibold text-ink">
                {t.studio.formatVideo}
              </div>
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
            </div>

            {scriptViewMode === "full_text" ? (
              <div className="rounded-xl border border-hairline bg-subtle/60 p-5 text-sm leading-relaxed text-ink whitespace-pre-line">
                <HighlightedText
                  text={payload.segments
                    .map((s) => s.audioVoiceover)
                    .filter(Boolean)
                    .join("\n\n")}
                  violations={violations}
                  uiLanguage={uiLanguage}
                />
              </div>
            ) : (
              <div className="space-y-3">
                {payload.segments.map((seg, idx) => (
                  <div
                    key={idx}
                    className="space-y-3 rounded-xl border border-hairline bg-subtle/40 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="grid flex-1 gap-2 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor={`seg-time-${idx}`}
                            className="mb-1 block text-[11px] font-medium text-muted"
                          >
                            {t.calendar.timestampLabel}
                          </label>
                          <input
                            id={`seg-time-${idx}`}
                            type="text"
                            value={seg.timecode ?? ""}
                            onChange={(e) => {
                              const next = [...payload.segments];
                              next[idx] = { ...seg, timecode: e.target.value };
                              setPayload({ ...payload, segments: next });
                            }}
                            placeholder={t.studio.timestampPlaceholder}
                            className="h-9 w-full rounded-lg border border-control bg-white px-3 font-mono text-xs text-ink focus:border-rail"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor={`seg-beat-${idx}`}
                            className="mb-1 block text-[11px] font-medium text-muted"
                          >
                            {t.calendar.beatLabel}
                          </label>
                          <input
                            id={`seg-beat-${idx}`}
                            type="text"
                            value={seg.section}
                            onChange={(e) => {
                              const next = [...payload.segments];
                              next[idx] = { ...seg, section: e.target.value };
                              setPayload({ ...payload, segments: next });
                            }}
                            placeholder={t.studio.beatPlaceholder}
                            className="h-9 w-full rounded-lg border border-control bg-white px-3 text-xs font-semibold text-ink focus:border-rail"
                          />
                        </div>
                      </div>

                      {payload.segments.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setPendingDelete({
                              type: "beat",
                              idx,
                              label: seg.section || `Beat ${idx + 1}`,
                            })
                          }
                          aria-label={`Remove beat ${idx + 1}`}
                          className="mt-4 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>

                    <div className="grid gap-3 md:grid-cols-2">
                      <div>
                        <label
                          htmlFor={`seg-visual-${idx}`}
                          className="mb-1 block text-[11px] font-medium text-muted"
                        >
                          {t.calendar.visualCueLabel}
                        </label>
                        <textarea
                          id={`seg-visual-${idx}`}
                          rows={3}
                          value={seg.visualCue}
                          onChange={(e) => {
                            const next = [...payload.segments];
                            next[idx] = { ...seg, visualCue: e.target.value };
                            setPayload({ ...payload, segments: next });
                          }}
                          className="w-full rounded-lg border border-control bg-white p-2.5 text-sm leading-relaxed text-ink focus:border-rail"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`seg-audio-${idx}`}
                          className="mb-1 block text-[11px] font-medium text-muted"
                        >
                          {t.calendar.voiceoverLabel}
                        </label>
                        <textarea
                          id={`seg-audio-${idx}`}
                          rows={3}
                          value={seg.audioVoiceover}
                          onChange={(e) => {
                            const next = [...payload.segments];
                            next[idx] = {
                              ...seg,
                              audioVoiceover: e.target.value,
                            };
                            setPayload({ ...payload, segments: next });
                          }}
                          className="w-full rounded-lg border border-control bg-white p-2.5 text-sm leading-relaxed text-ink focus:border-rail"
                        />
                      </div>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() =>
                    setPayload({
                      ...payload,
                      segments: [
                        ...payload.segments,
                        {
                          timecode: "",
                          section: `Beat ${payload.segments.length + 1}`,
                          visualCue: "",
                          audioVoiceover: "",
                        },
                      ],
                    })
                  }
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-dashed border-control bg-white px-3.5 text-xs font-medium text-ink transition hover:border-rail hover:text-rail-ink"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.calendar.addBeatBtn}
                </button>
              </div>
            )}
          </div>
        )}

        {payload.format === "carousel" && (
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              {payload.slides.map((slide, idx) => (
                <div
                  key={`${slide.slideNumber}-${idx}`}
                  className="space-y-2.5 rounded-xl border border-hairline bg-subtle/40 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-rail-ink">
                      Slide {idx + 1}
                    </span>
                    {payload.slides.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setPendingDelete({ type: "slide", idx })
                        }
                        aria-label={`Remove slide ${idx + 1}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-muted hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                  <div>
                    <label
                      htmlFor={`slide-head-${idx}`}
                      className="mb-1 block text-[11px] font-medium text-muted"
                    >
                      {t.calendar.slideHeadlineLabel}
                    </label>
                    <input
                      id={`slide-head-${idx}`}
                      type="text"
                      value={slide.headline}
                      onChange={(e) => {
                        const next = [...payload.slides];
                        next[idx] = { ...slide, headline: e.target.value };
                        setPayload({ ...payload, slides: next });
                      }}
                      className="h-9 w-full rounded-lg border border-control bg-white px-3 text-sm font-semibold text-ink focus:border-rail"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`slide-body-${idx}`}
                      className="mb-1 block text-[11px] font-medium text-muted"
                    >
                      {t.calendar.slideBodyLabel}
                    </label>
                    <textarea
                      id={`slide-body-${idx}`}
                      rows={3}
                      value={slide.body}
                      onChange={(e) => {
                        const next = [...payload.slides];
                        next[idx] = { ...slide, body: e.target.value };
                        setPayload({ ...payload, slides: next });
                      }}
                      className="w-full rounded-lg border border-control bg-white p-2.5 text-sm leading-relaxed text-ink focus:border-rail"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`slide-visual-${idx}`}
                      className="mb-1 block text-[11px] font-medium text-muted"
                    >
                      {t.calendar.slideVisualLabel}
                    </label>
                    <input
                      id={`slide-visual-${idx}`}
                      type="text"
                      value={slide.visualDirection}
                      onChange={(e) => {
                        const next = [...payload.slides];
                        next[idx] = {
                          ...slide,
                          visualDirection: e.target.value,
                        };
                        setPayload({ ...payload, slides: next });
                      }}
                      className="h-9 w-full rounded-lg border border-control bg-white px-3 text-xs text-ink focus:border-rail"
                    />
                  </div>
                </div>
              ))}
            </div>

            {payload.slides.length < 20 && (
              <button
                type="button"
                onClick={() =>
                  setPayload({
                    ...payload,
                    slides: [
                      ...payload.slides,
                      {
                        slideNumber: payload.slides.length + 1,
                        role: `Slide ${payload.slides.length + 1}`,
                        headline: "",
                        body: "",
                        visualDirection: "",
                      },
                    ],
                  })
                }
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-dashed border-control bg-white px-3.5 text-xs font-medium text-ink transition hover:border-rail hover:text-rail-ink"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                {t.calendar.addSlideBtn} ({payload.slides.length}/20)
              </button>
            )}

            <div className="border-t border-hairline pt-4">
              <label
                htmlFor="carousel-caption-editor"
                className="mb-1.5 block text-xs font-medium text-muted"
              >
                {t.calendar.carouselCaptionLabel}
              </label>
              <textarea
                id="carousel-caption-editor"
                rows={4}
                value={payload.caption}
                onChange={(e) =>
                  setPayload({ ...payload, caption: e.target.value })
                }
                className="w-full rounded-lg border border-control bg-white p-3 text-sm leading-relaxed text-ink focus:border-rail"
              />
            </div>
          </div>
        )}

        {payload.format === "single_post" && (
          <div className="space-y-4">
            <div>
              <label
                htmlFor="single-post-main"
                className="mb-1.5 block text-xs font-medium text-muted"
              >
                {t.calendar.primaryCopyLabel}
              </label>
              <textarea
                id="single-post-main"
                rows={7}
                value={payload.post.mainCopy}
                onChange={(e) =>
                  setPayload({
                    ...payload,
                    post: { ...payload.post, mainCopy: e.target.value },
                  })
                }
                placeholder={t.calendar.bodyPlaceholder}
                className="w-full rounded-lg border border-control bg-white p-3.5 text-sm leading-relaxed text-ink focus:border-rail"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {payload.post.alternativeHooks.map((hook, idx) => (
                <div key={idx}>
                  <label
                    htmlFor={`single-hook-${idx}`}
                    className="mb-1 block text-xs font-medium text-muted"
                  >
                    {t.calendar.altHooksLabel} #{idx + 1}
                  </label>
                  <input
                    id={`single-hook-${idx}`}
                    type="text"
                    value={hook}
                    onChange={(e) => {
                      const nextHooks: [string, string] = [
                        ...payload.post.alternativeHooks,
                      ] as [string, string];
                      nextHooks[idx] = e.target.value;
                      setPayload({
                        ...payload,
                        post: { ...payload.post, alternativeHooks: nextHooks },
                      });
                    }}
                    className="h-9 w-full rounded-lg border border-control bg-white px-3 text-sm text-ink focus:border-rail"
                  />
                </div>
              ))}
            </div>

            <div>
              <label
                htmlFor="single-hashtags"
                className="mb-1 block text-xs font-medium text-muted"
              >
                {t.calendar.hashtagsLabel}
              </label>
              <input
                id="single-hashtags"
                type="text"
                value={hashtagsRaw}
                onChange={(e) => setHashtagsRaw(e.target.value)}
                placeholder="#brandvoice #copywriting"
                className="h-9 w-full rounded-lg border border-control bg-white px-3 font-mono text-xs text-ink focus:border-rail"
              />
              <p className="mt-1 text-[11px] text-muted">
                {t.calendar.hashtagsHint}
              </p>
            </div>
          </div>
        )}

        {payload.format === "caption" && (
          <div className="space-y-4">
            <div>
              <label
                htmlFor="caption-hook-editor"
                className="mb-1.5 block text-xs font-medium text-muted"
              >
                {t.studio.captionHook}
              </label>
              <textarea
                id="caption-hook-editor"
                rows={2}
                value={payload.caption.hook}
                onChange={(e) =>
                  setPayload({
                    ...payload,
                    caption: { ...payload.caption, hook: e.target.value },
                  })
                }
                className="w-full rounded-lg border border-control bg-white p-3 text-sm font-semibold text-ink focus:border-rail"
              />
            </div>

            <div>
              <label
                htmlFor="caption-body-editor"
                className="mb-1.5 block text-xs font-medium text-muted"
              >
                {t.studio.captionBody}
              </label>
              <textarea
                id="caption-body-editor"
                rows={6}
                value={payload.caption.body}
                onChange={(e) =>
                  setPayload({
                    ...payload,
                    caption: { ...payload.caption, body: e.target.value },
                  })
                }
                placeholder={t.calendar.bodyPlaceholder}
                className="w-full rounded-lg border border-control bg-white p-3 text-sm leading-relaxed text-ink focus:border-rail"
              />
            </div>

            <div>
              <label
                htmlFor="caption-cta-editor"
                className="mb-1.5 block text-xs font-medium text-muted"
              >
                {t.studio.captionCta}
              </label>
              <input
                id="caption-cta-editor"
                type="text"
                value={payload.caption.cta}
                onChange={(e) =>
                  setPayload({
                    ...payload,
                    caption: { ...payload.caption, cta: e.target.value },
                  })
                }
                className="h-10 w-full rounded-lg border border-control bg-white px-3 text-sm text-ink focus:border-rail"
              />
            </div>

            <div>
              <label
                htmlFor="caption-hashtags-editor"
                className="mb-1 block text-xs font-medium text-muted"
              >
                {t.calendar.hashtagsLabel}
              </label>
              <input
                id="caption-hashtags-editor"
                type="text"
                value={hashtagsRaw}
                onChange={(e) => setHashtagsRaw(e.target.value)}
                placeholder="#brandvoice #socialmedia"
                className="h-9 w-full rounded-lg border border-control bg-white px-3 font-mono text-xs text-ink focus:border-rail"
              />
              <p className="mt-1 text-[11px] text-muted">
                {t.calendar.hashtagsHint}
              </p>
            </div>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={pendingDelete !== null}
        title={
          pendingDelete?.type === "item"
            ? uiLanguage === "id"
              ? "Hapus konten ini?"
              : "Delete this content?"
            : pendingDelete?.type === "beat"
              ? uiLanguage === "id"
                ? "Hapus segmen video?"
                : "Delete video beat?"
              : uiLanguage === "id"
                ? "Hapus slide ini?"
                : "Delete this slide?"
        }
        description={
          pendingDelete?.type === "item"
            ? uiLanguage === "id"
              ? `Konten "${payload.title || "tanpa judul"}" akan dihapus permanen dari kalender copy.`
              : `"${payload.title || "Untitled"}" will be permanently removed from your copy calendar.`
            : pendingDelete?.type === "beat"
              ? uiLanguage === "id"
                ? `Segmen "${pendingDelete.label}" beserta visual dan voiceover di dalamnya akan dihapus.`
                : `"${pendingDelete.label}" and its visual cue and voiceover will be removed.`
              : pendingDelete?.type === "slide"
                ? uiLanguage === "id"
                  ? `Slide ${pendingDelete.idx + 1} akan dihapus dari carousel ini.`
                  : `Slide ${pendingDelete.idx + 1} will be removed from this carousel.`
                : ""
        }
        confirmLabel={uiLanguage === "id" ? "Hapus" : "Delete"}
        cancelLabel={t.modals.cancel}
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </form>
  );
}
