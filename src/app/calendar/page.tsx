"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  FileText,
  Film,
  Layers,
  List,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { useBrandRail } from "@/context/brandrail-context";
import { extractPayloadStrings } from "@/lib/guardrail-scanner";
import {
  ContentFormat,
  ContentStatus,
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

function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getItemDateKey(item: GeneratedContent): string {
  if (item.scheduledDate && /^\d{4}-\d{2}-\d{2}$/.test(item.scheduledDate)) {
    return item.scheduledDate;
  }
  return item.createdAt.slice(0, 10);
}

function getFormatIcon(format: GeneratedContent["format"]) {
  if (format === "video_script") return Film;
  if (format === "carousel") return Layers;
  return FileText;
}

function getFormatLabel(format: GeneratedContent["format"]): string {
  if (format === "video_script") return "Video script";
  if (format === "carousel") return "Carousel";
  if (format === "caption") return "Caption";
  return "Single post";
}

export default function CopyCalendarPage() {
  const {
    activeBrand,
    displayBrandName,
    brandHistory,
    saveGeneratedContent,
    updateGeneratedContent,
    deleteGeneratedContent,
    uiLanguage,
    t,
  } = useBrandRail();

  const today = useMemo(() => new Date(), []);
  const todayKey = useMemo(() => toDateKey(today), [today]);

  const [currentMonth, setCurrentMonth] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [viewMode, setViewMode] = useState<"calendar" | "list">("calendar");
  const [statusFilter, setStatusFilter] = useState<"all" | ContentStatus>(
    "all"
  );
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftFormat, setDraftFormat] = useState<ContentFormat>("single_post");
  const [draftDate, setDraftDate] = useState(todayKey);
  const [draftStatus, setDraftStatus] = useState<ContentStatus>("scheduled");
  const [draftChannel, setDraftChannel] = useState("Instagram");
  const [draftBody, setDraftBody] = useState("");

  useEffect(() => {
    if (!addModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAddModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [addModalOpen]);

  const openAddModal = (presetDate?: string) => {
    setDraftTitle("");
    setDraftFormat("single_post");
    setDraftDate(presetDate || todayKey);
    setDraftStatus("scheduled");
    setDraftChannel("Instagram");
    setDraftBody("");
    setAddModalOpen(true);
  };

  const handleSaveManualContent = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = draftTitle.trim();
    const cleanBody = draftBody.trim();
    if (!cleanTitle || !cleanBody) return;

    let payload: GeneratedPayload;
    if (draftFormat === "video_script") {
      payload = {
        format: "video_script",
        title: cleanTitle,
        segments: [
          {
            timecode: "00:00 - 00:30",
            section: "Script",
            visualCue: "",
            audioVoiceover: cleanBody,
          },
        ],
      };
    } else if (draftFormat === "carousel") {
      payload = {
        format: "carousel",
        title: cleanTitle,
        caption: cleanBody,
        slides: [
          {
            slideNumber: 1,
            role: "Slide 1",
            headline: cleanTitle,
            body: cleanBody,
            visualDirection: "",
          },
        ],
      };
    } else if (draftFormat === "caption") {
      payload = {
        format: "caption",
        title: cleanTitle,
        caption: {
          hook: cleanTitle,
          body: cleanBody,
          cta: "",
          hashtags: [],
        },
      };
    } else {
      payload = {
        format: "single_post",
        title: cleanTitle,
        post: {
          mainCopy: cleanBody,
          alternativeHooks: ["", ""],
          hashtags: [],
        },
      };
    }

    saveGeneratedContent({
      id: `manual-${Date.now()}`,
      brandId: activeBrand.id,
      format: draftFormat,
      brief: cleanTitle,
      injectedMessageIds: [],
      payload,
      scheduledDate: draftDate || todayKey,
      status: draftStatus,
      channel: draftChannel,
      language: activeBrand.primaryLanguage === "en" ? "en" : "id",
      createdAt: new Date().toISOString(),
    });
    setAddModalOpen(false);
  };

  const selectedItem = useMemo(
    () => brandHistory.find((item) => item.id === selectedItemId) ?? null,
    [brandHistory, selectedItemId]
  );

  useEffect(() => {
    if (!selectedItemId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedItemId(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedItemId]);

  const filteredItems = useMemo(() => {
    return brandHistory
      .filter((item) => {
        if (statusFilter === "all") return true;
        return (item.status ?? "draft") === statusFilter;
      })
      .sort((a, b) => getItemDateKey(a).localeCompare(getItemDateKey(b)));
  }, [brandHistory, statusFilter]);

  const itemsByDate = useMemo(() => {
    const map = new Map<string, GeneratedContent[]>();
    for (const item of filteredItems) {
      const key = getItemDateKey(item);
      const list = map.get(key) ?? [];
      list.push(item);
      map.set(key, list);
    }
    return map;
  }, [filteredItems]);

  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const startOffset = firstDay.getDay(); // 0 = Sun
    const gridStart = new Date(year, month, 1 - startOffset);

    const days: Array<{ date: Date; key: string; inMonth: boolean }> = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(
        gridStart.getFullYear(),
        gridStart.getMonth(),
        gridStart.getDate() + i
      );
      days.push({
        date: d,
        key: toDateKey(d),
        inMonth: d.getMonth() === month,
      });
    }
    return days;
  }, [currentMonth]);

  const weekdayLabels =
    uiLanguage === "id"
      ? ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"]
      : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const monthHeading = currentMonth.toLocaleDateString(
    uiLanguage === "id" ? "id-ID" : "en-US",
    { month: "long", year: "numeric" }
  );

  const getStatusMeta = (status?: ContentStatus) => {
    const s = status ?? "draft";
    if (s === "published") {
      return {
        label: t.calendar.statusPublished,
        dot: "bg-emerald-600",
        pill: "border-emerald-200 bg-emerald-50 text-emerald-800",
      };
    }
    if (s === "scheduled") {
      return {
        label: t.calendar.statusScheduled,
        dot: "bg-rail",
        pill: "border-rail-border bg-rail-soft text-rail-ink",
      };
    }
    return {
      label: t.calendar.statusDraft,
      dot: "bg-muted",
      pill: "border-hairline bg-subtle text-muted",
    };
  };

  const handleCopyItem = async (item: GeneratedContent) => {
    const text = extractPayloadStrings(item.payload).join("\n\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            {t.calendar.title}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {t.calendar.subtitle(displayBrandName)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => openAddModal()}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-rail px-4 text-[13px] font-semibold text-white transition hover:bg-rail-hover"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {t.calendar.addContentBtn}
          </button>
          <Link
            href="/studio"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-hairline bg-white px-4 text-[13px] font-medium text-ink transition hover:bg-subtle"
          >
            {t.calendar.goToStudio}
          </Link>
        </div>
      </div>

      {/* Controls Bar: Month Navigation + Status Filter + Calendar/List Switch */}
      <div className="flex flex-col gap-3 rounded-xl border border-hairline bg-white p-3.5 shadow-[0_1px_2px_rgba(24,24,27,0.03)] lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {viewMode === "calendar" && (
            <>
              <div className="inline-flex items-center rounded-lg border border-hairline bg-white">
                <button
                  type="button"
                  onClick={() =>
                    setCurrentMonth(
                      (prev) =>
                        new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
                    )
                  }
                  aria-label="Previous month"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-l-lg text-muted transition hover:bg-subtle hover:text-ink"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="min-w-[140px] px-3 text-center text-[13.5px] font-semibold capitalize text-ink">
                  {monthHeading}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setCurrentMonth(
                      (prev) =>
                        new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
                    )
                  }
                  aria-label="Next month"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-r-lg text-muted transition hover:bg-subtle hover:text-ink"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <button
                type="button"
                onClick={() =>
                  setCurrentMonth(
                    new Date(today.getFullYear(), today.getMonth(), 1)
                  )
                }
                className="h-8 rounded-lg border border-hairline bg-white px-3 text-xs font-medium text-ink transition hover:bg-subtle"
              >
                {t.calendar.today}
              </button>
            </>
          )}

          <div
            role="group"
            aria-label="Filter by status"
            className="inline-flex flex-wrap items-center gap-1"
          >
            {(
              [
                { id: "all", label: t.calendar.filterAll },
                { id: "draft", label: t.calendar.statusDraft },
                { id: "scheduled", label: t.calendar.statusScheduled },
                { id: "published", label: t.calendar.statusPublished },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setStatusFilter(opt.id)}
                aria-pressed={statusFilter === opt.id}
                className={`h-8 rounded-lg px-2.5 text-xs font-medium transition ${
                  statusFilter === opt.id
                    ? "bg-rail-soft font-semibold text-rail-ink"
                    : "text-muted hover:bg-subtle hover:text-ink"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div
          role="group"
          aria-label="Calendar view mode"
          className="inline-flex self-start rounded-lg bg-segment p-0.5 lg:self-auto"
        >
          <button
            type="button"
            onClick={() => setViewMode("calendar")}
            aria-pressed={viewMode === "calendar"}
            className={`inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition ${
              viewMode === "calendar"
                ? "bg-white text-ink shadow-sm"
                : "text-muted hover:text-ink"
            }`}
          >
            <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
            {t.calendar.viewCalendar}
          </button>
          <button
            type="button"
            onClick={() => setViewMode("list")}
            aria-pressed={viewMode === "list"}
            className={`inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition ${
              viewMode === "list"
                ? "bg-white text-ink shadow-sm"
                : "text-muted hover:text-ink"
            }`}
          >
            <List className="h-3.5 w-3.5" aria-hidden="true" />
            {t.calendar.viewList}
          </button>
        </div>
      </div>

      {/* Empty State Banner when brand has 0 saved drafts */}
      {brandHistory.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-control bg-white px-6 py-12 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rail-soft text-rail">
            <CalendarDays className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-ink">
            {t.calendar.emptyTitle}
          </h2>
          <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted">
            {t.calendar.emptyDesc}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => openAddModal()}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-rail px-4 text-xs font-semibold text-white transition hover:bg-rail-hover"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {t.calendar.addContentBtn}
            </button>
            <Link
              href="/studio"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-hairline bg-white px-4 text-xs font-medium text-ink transition hover:bg-subtle"
            >
              {t.calendar.goToStudio}
            </Link>
          </div>
        </div>
      )}

      {/* CALENDAR GRID VIEW */}
      {brandHistory.length > 0 && viewMode === "calendar" && (
        <div className="overflow-x-auto rounded-xl border border-hairline bg-white shadow-[0_1px_2px_rgba(24,24,27,0.03)]">
          <div className="min-w-[700px]">
            <div className="grid grid-cols-7 border-b border-hairline bg-subtle/60">
              {weekdayLabels.map((day) => (
                <div
                  key={day}
                  className="px-3 py-2.5 text-xs font-semibold text-muted"
                >
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 divide-x divide-y divide-hairline">
              {calendarDays.map((cell) => {
                const dayItems = itemsByDate.get(cell.key) ?? [];
                const isToday = cell.key === todayKey;

                return (
                  <div
                    key={cell.key}
                    className={`min-h-[112px] p-2 ${
                      cell.inMonth ? "bg-white" : "bg-canvas/70"
                    }`}
                  >
                    <div className="mb-1.5 flex items-center justify-between">
                      <span
                        className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium ${
                          isToday
                            ? "bg-rail font-semibold text-white"
                            : cell.inMonth
                            ? "text-ink"
                            : "text-muted/60"
                        }`}
                      >
                        {cell.date.getDate()}
                      </span>
                      <div className="flex items-center gap-1">
                        {dayItems.length > 0 && (
                          <span className="font-mono text-[10px] text-muted">
                            {dayItems.length}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => openAddModal(cell.key)}
                          aria-label={`${t.calendar.addContentBtn} (${cell.key})`}
                          className="inline-flex h-5 w-5 items-center justify-center rounded text-muted/70 transition hover:bg-subtle hover:text-ink"
                        >
                          <Plus className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1">
                      {dayItems.map((item) => {
                        const statusMeta = getStatusMeta(item.status);
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setSelectedItemId(item.id)}
                            className="flex w-full items-center gap-1.5 rounded-lg border border-hairline bg-subtle/70 px-2 py-1 text-left text-[11.5px] font-medium text-ink transition hover:border-rail hover:bg-rail-soft/60"
                          >
                            <span
                              aria-hidden="true"
                              className={`h-1.5 w-1.5 shrink-0 rounded-full ${statusMeta.dot}`}
                            />
                            <span className="truncate">
                              {item.payload.title}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* LIST VIEW */}
      {brandHistory.length > 0 && viewMode === "list" && (
        <div className="overflow-x-auto rounded-xl border border-hairline bg-white shadow-[0_1px_2px_rgba(24,24,27,0.03)]">
          <table className="w-full min-w-[600px] border-collapse text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-hairline bg-subtle/60 text-xs font-medium text-muted">
                <th className="w-36 px-5 py-3">{t.calendar.dateLabel}</th>
                <th className="px-5 py-3">Title</th>
                <th className="w-32 px-5 py-3">{t.calendar.channelFieldLabel}</th>
                <th className="w-32 px-5 py-3">{t.calendar.statusFieldLabel}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {filteredItems.map((item) => {
                const FormatIcon = getFormatIcon(item.format);
                const statusMeta = getStatusMeta(item.status);
                return (
                  <tr
                    key={item.id}
                    onClick={() => setSelectedItemId(item.id)}
                    className="cursor-pointer transition hover:bg-canvas/70"
                  >
                    <td className="px-5 py-3.5 font-mono text-xs text-muted">
                      {getItemDateKey(item)}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <FormatIcon
                          className="h-4 w-4 shrink-0 text-rail"
                          aria-hidden="true"
                        />
                        <div>
                          <div className="font-semibold text-ink">
                            {item.payload.title}
                          </div>
                          <div className="text-xs text-muted">
                            {getFormatLabel(item.format)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-muted">
                      {item.channel || "Instagram"}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusMeta.pill}`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 rounded-full ${statusMeta.dot}`}
                        />
                        {statusMeta.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Own Content Modal */}
      {addModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="calendar-add-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAddModalOpen(false);
          }}
        >
          <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-hairline bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-hairline px-6 py-4">
              <h2
                id="calendar-add-modal-title"
                className="text-base font-semibold text-ink"
              >
                {t.calendar.addModalTitle}
              </h2>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                aria-label={t.calendar.close}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-subtle hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form
              onSubmit={handleSaveManualContent}
              className="space-y-4 p-6"
            >
              <div>
                <label
                  htmlFor="manual-content-title"
                  className="mb-1.5 block text-xs font-medium text-muted"
                >
                  {t.calendar.titleLabel}
                </label>
                <input
                  id="manual-content-title"
                  type="text"
                  required
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  placeholder={t.calendar.titlePlaceholder}
                  className="h-10 w-full rounded-lg border border-control bg-white px-3.5 text-sm text-ink placeholder:text-muted focus:border-rail"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="manual-content-format"
                    className="mb-1.5 block text-xs font-medium text-muted"
                  >
                    {t.calendar.formatLabel}
                  </label>
                  <select
                    id="manual-content-format"
                    value={draftFormat}
                    onChange={(e) =>
                      setDraftFormat(e.target.value as ContentFormat)
                    }
                    className="h-10 w-full rounded-lg border border-control bg-white px-3 text-sm text-ink focus:border-rail"
                  >
                    <option value="single_post">
                      {t.studio.formatSinglePost}
                    </option>
                    <option value="caption">{t.studio.formatCaption}</option>
                    <option value="carousel">{t.studio.formatCarousel}</option>
                    <option value="video_script">{t.studio.formatVideo}</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="manual-content-date"
                    className="mb-1.5 block text-xs font-medium text-muted"
                  >
                    {t.calendar.dateLabel}
                  </label>
                  <input
                    id="manual-content-date"
                    type="date"
                    required
                    value={draftDate}
                    onChange={(e) => setDraftDate(e.target.value)}
                    className="h-10 w-full rounded-lg border border-control bg-white px-3 text-sm text-ink focus:border-rail"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="manual-content-status"
                    className="mb-1.5 block text-xs font-medium text-muted"
                  >
                    {t.calendar.statusFieldLabel}
                  </label>
                  <select
                    id="manual-content-status"
                    value={draftStatus}
                    onChange={(e) =>
                      setDraftStatus(e.target.value as ContentStatus)
                    }
                    className="h-10 w-full rounded-lg border border-control bg-white px-3 text-sm text-ink focus:border-rail"
                  >
                    <option value="draft">{t.calendar.statusDraft}</option>
                    <option value="scheduled">
                      {t.calendar.statusScheduled}
                    </option>
                    <option value="published">
                      {t.calendar.statusPublished}
                    </option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="manual-content-channel"
                    className="mb-1.5 block text-xs font-medium text-muted"
                  >
                    {t.calendar.channelFieldLabel}
                  </label>
                  <select
                    id="manual-content-channel"
                    value={draftChannel}
                    onChange={(e) => setDraftChannel(e.target.value)}
                    className="h-10 w-full rounded-lg border border-control bg-white px-3 text-sm text-ink focus:border-rail"
                  >
                    {CHANNEL_OPTIONS.map((ch) => (
                      <option key={ch} value={ch}>
                        {ch}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="manual-content-body"
                  className="mb-1.5 block text-xs font-medium text-muted"
                >
                  {t.calendar.bodyLabel}
                </label>
                <textarea
                  id="manual-content-body"
                  rows={5}
                  required
                  value={draftBody}
                  onChange={(e) => setDraftBody(e.target.value)}
                  placeholder={t.calendar.bodyPlaceholder}
                  className="w-full rounded-lg border border-control bg-white px-3.5 py-2.5 text-sm leading-relaxed text-ink placeholder:text-muted focus:border-rail"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="h-9 rounded-lg border border-hairline bg-white px-4 text-xs font-medium text-ink hover:bg-subtle"
                >
                  {t.modals.cancel}
                </button>
                <button
                  type="submit"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-rail px-4 text-xs font-semibold text-white hover:bg-rail-hover"
                >
                  <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.calendar.saveContentBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Copy Detail & Reschedule Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="calendar-item-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedItemId(null);
          }}
        >
          <div className="flex max-h-[88dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-hairline bg-white shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-hairline px-6 py-4">
              <div className="min-w-0">
                <div className="text-xs font-medium text-muted">
                  {getFormatLabel(selectedItem.format)}
                  {selectedItem.language
                    ? ` · ${selectedItem.language.toUpperCase()}`
                    : ""}
                </div>
                <h2
                  id="calendar-item-modal-title"
                  className="mt-0.5 text-base font-semibold text-ink"
                >
                  {selectedItem.payload.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItemId(null)}
                aria-label={t.calendar.close}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-subtle hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              {/* Inline Schedule Controls */}
              <div className="grid gap-3 rounded-xl border border-hairline bg-subtle/60 p-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="detail-schedule-date"
                    className="mb-1 block text-xs font-medium text-muted"
                  >
                    {t.calendar.dateLabel}
                  </label>
                  <input
                    id="detail-schedule-date"
                    type="date"
                    value={getItemDateKey(selectedItem)}
                    onChange={(e) =>
                      updateGeneratedContent(selectedItem.id, {
                        scheduledDate: e.target.value,
                      })
                    }
                    className="h-9 w-full rounded-lg border border-control bg-white px-2.5 text-xs font-medium text-ink focus:border-rail"
                  />
                </div>

                <div>
                  <label
                    htmlFor="detail-status-select"
                    className="mb-1 block text-xs font-medium text-muted"
                  >
                    {t.calendar.statusFieldLabel}
                  </label>
                  <select
                    id="detail-status-select"
                    value={selectedItem.status ?? "draft"}
                    onChange={(e) =>
                      updateGeneratedContent(selectedItem.id, {
                        status: e.target.value as ContentStatus,
                      })
                    }
                    className="h-9 w-full rounded-lg border border-control bg-white px-2.5 text-xs font-medium text-ink focus:border-rail"
                  >
                    <option value="draft">{t.calendar.statusDraft}</option>
                    <option value="scheduled">
                      {t.calendar.statusScheduled}
                    </option>
                    <option value="published">
                      {t.calendar.statusPublished}
                    </option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="detail-channel-select"
                    className="mb-1 block text-xs font-medium text-muted"
                  >
                    {t.calendar.channelFieldLabel}
                  </label>
                  <select
                    id="detail-channel-select"
                    value={selectedItem.channel ?? "Instagram"}
                    onChange={(e) =>
                      updateGeneratedContent(selectedItem.id, {
                        channel: e.target.value,
                      })
                    }
                    className="h-9 w-full rounded-lg border border-control bg-white px-2.5 text-xs font-medium text-ink focus:border-rail"
                  >
                    {CHANNEL_OPTIONS.map((ch) => (
                      <option key={ch} value={ch}>
                        {ch}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Copy Content Preview */}
              {selectedItem.payload.format === "video_script" && (
                <div className="space-y-3">
                  {selectedItem.payload.segments.map((seg, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-hairline bg-white p-4"
                    >
                      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-rail-ink">
                        {seg.timecode && (
                          <span className="rounded-md bg-rail-soft px-2 py-0.5 font-mono text-[11px]">
                            {seg.timecode}
                          </span>
                        )}
                        <span>{seg.section}</span>
                      </div>
                      <p className="mt-1.5 text-xs text-muted">
                        <span className="font-semibold text-ink">Visual:</span>{" "}
                        {seg.visualCue}
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-ink">
                        {seg.audioVoiceover}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {selectedItem.payload.format === "carousel" && (
                <div className="space-y-3">
                  <div className="rounded-xl border border-hairline bg-subtle/40 p-4 text-sm leading-relaxed text-ink">
                    {selectedItem.payload.caption}
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {selectedItem.payload.slides.map((slide) => (
                      <div
                        key={slide.slideNumber}
                        className="rounded-xl border border-hairline bg-white p-3.5"
                      >
                        <div className="text-[11px] font-semibold text-rail-ink">
                          {slide.role}
                        </div>
                        <div className="mt-1 text-sm font-semibold text-ink">
                          {slide.headline}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-muted">
                          {slide.body}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedItem.payload.format === "single_post" && (
                <div className="space-y-3">
                  <div className="whitespace-pre-wrap rounded-xl border border-hairline bg-white p-4 text-sm leading-relaxed text-ink">
                    {selectedItem.payload.post.mainCopy}
                  </div>
                  {selectedItem.payload.post.hashtags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {selectedItem.payload.post.hashtags.map((tag, idx) => (
                        <span
                          key={idx}
                          className="rounded-full bg-subtle px-2.5 py-0.5 text-xs font-medium text-muted"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {selectedItem.payload.format === "caption" && (
                <div className="space-y-3">
                  <div className="space-y-3 rounded-xl border border-hairline bg-white p-4 text-sm leading-relaxed text-ink">
                    <p className="font-semibold">
                      {selectedItem.payload.caption.hook}
                    </p>
                    <p className="whitespace-pre-wrap">
                      {selectedItem.payload.caption.body}
                    </p>
                    <p className="font-medium text-rail-ink">
                      {selectedItem.payload.caption.cta}
                    </p>
                  </div>
                  {selectedItem.payload.caption.hashtags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {selectedItem.payload.caption.hashtags.map((tag, idx) => (
                        <span
                          key={idx}
                          className="rounded-full bg-subtle px-2.5 py-0.5 text-xs font-medium text-muted"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-hairline px-6 py-3.5">
              <button
                type="button"
                onClick={() => {
                  deleteGeneratedContent(selectedItem.id);
                  setSelectedItemId(null);
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 text-xs font-medium text-red-700 transition hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                {t.calendar.deleteItem}
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyItem(selectedItem)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-hairline bg-white px-3.5 text-xs font-medium text-ink transition hover:bg-subtle"
                >
                  {copiedId === selectedItem.id ? (
                    <Check
                      className="h-3.5 w-3.5 text-emerald-700"
                      aria-hidden="true"
                    />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {copiedId === selectedItem.id
                    ? t.brandDna.copied
                    : t.calendar.copyText}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedItemId(null)}
                  className="h-9 rounded-lg bg-rail px-4 text-xs font-semibold text-white transition hover:bg-rail-hover"
                >
                  {t.calendar.close}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
