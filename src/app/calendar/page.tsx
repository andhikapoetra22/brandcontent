"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  FileText,
  Film,
  Layers,
  List,
  Plus,
} from "lucide-react";
import { useBrandRail } from "@/context/brandrail-context";
import { ContentStatus, GeneratedContent } from "@/types/brandrail";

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
  const router = useRouter();
  const { displayBrandName, brandHistory, uiLanguage, t } = useBrandRail();

  const today = useMemo(() => new Date(), []);
  const todayKey = useMemo(() => toDateKey(today), [today]);

  const [currentMonth, setCurrentMonth] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [viewMode, setViewMode] = useState<"calendar" | "list">("calendar");
  const [statusFilter, setStatusFilter] = useState<"all" | ContentStatus>(
    "all"
  );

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
    const startOffset = firstDay.getDay();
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
          <Link
            href="/calendar/new"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-rail px-4 text-[13px] font-semibold text-white transition hover:bg-rail-hover"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {t.calendar.addContentBtn}
          </Link>
          <Link
            href="/studio"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-hairline bg-white px-4 text-[13px] font-medium text-ink transition hover:bg-subtle"
          >
            {t.calendar.goToStudio}
          </Link>
        </div>
      </div>

      {/* Controls Bar */}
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

      {/* Empty State Banner */}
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
            <Link
              href="/calendar/new"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-rail px-4 text-xs font-semibold text-white transition hover:bg-rail-hover"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {t.calendar.addContentBtn}
            </Link>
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
                      cell.inMonth ? "bg-white" : "bg-subtle/40"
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
                        <Link
                          href={`/calendar/new?date=${cell.key}`}
                          aria-label={`${t.calendar.addContentBtn} (${cell.key})`}
                          className="inline-flex h-5 w-5 items-center justify-center rounded text-muted/70 transition hover:bg-subtle hover:text-ink"
                        >
                          <Plus className="h-3 w-3" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>

                    <div className="space-y-1">
                      {dayItems.map((item) => {
                        const statusMeta = getStatusMeta(item.status);
                        return (
                          <Link
                            key={item.id}
                            href={`/calendar/${item.id}`}
                            className="flex w-full items-center gap-1.5 rounded-lg border border-hairline bg-subtle/70 px-2 py-1 text-left text-[11.5px] font-medium text-ink transition hover:border-rail hover:bg-rail-soft/60"
                          >
                            <span
                              aria-hidden="true"
                              className={`h-1.5 w-1.5 shrink-0 rounded-full ${statusMeta.dot}`}
                            />
                            <span className="truncate">
                              {item.payload.title}
                            </span>
                          </Link>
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
                <th className="px-5 py-3">{t.calendar.titleLabel}</th>
                <th className="w-32 px-5 py-3">
                  {t.calendar.channelFieldLabel}
                </th>
                <th className="w-32 px-5 py-3">
                  {t.calendar.statusFieldLabel}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {filteredItems.map((item) => {
                const FormatIcon = getFormatIcon(item.format);
                const statusMeta = getStatusMeta(item.status);
                return (
                  <tr
                    key={item.id}
                    onClick={() => router.push(`/calendar/${item.id}`)}
                    className="cursor-pointer transition hover:bg-subtle/60"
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
    </div>
  );
}
