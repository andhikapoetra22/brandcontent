"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpenCheck,
  CalendarDays,
  Dna,
  LayoutGrid,
  Lock,
  PenLine,
  Plus,
  ShieldCheck,
  X,
} from "lucide-react";
import { useBrandRail } from "@/context/brandrail-context";

export function Sidebar({
  onNavigate,
  onClose,
}: {
  onNavigate?: () => void;
  onClose?: () => void;
}) {
  const pathname = usePathname();
  const {
    state,
    activeBrand,
    brandHistory,
    totalRulesCount,
    isGuest,
    isPro,
    effectiveGenerationsLimit,
    remainingGenerations,
    canCreateBrand,
    switchBrand,
    openNewBrandModal,
    openUpgradeModal,
    uiLanguage,
    t,
  } = useBrandRail();

  const usagePercent = isPro
    ? 100
    : Math.max(
        0,
        Math.min(100, (remainingGenerations / effectiveGenerationsLimit) * 100)
      );

  const navItems: Array<{
    href: string;
    label: string;
    hint: string;
    icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
    count?: number;
    guestLocked?: boolean;
  }> = [
    {
      href: "/brand-dna",
      label: t.nav.brandDna,
      hint: t.nav.brandDnaHint,
      icon: Dna,
      count: activeBrand.voicePillars.length,
    },
    {
      href: "/glossary",
      label: t.nav.glossary,
      hint: t.nav.glossaryHint,
      icon: BookOpenCheck,
      count: totalRulesCount,
      guestLocked: isGuest,
    },
    {
      href: "/checker",
      label: t.nav.checker,
      hint: t.nav.checkerHint,
      icon: ShieldCheck,
      guestLocked: isGuest,
    },
    {
      href: "/studio",
      label: t.nav.studio,
      hint: t.nav.studioHint,
      icon: PenLine,
    },
    {
      href: "/calendar",
      label: t.nav.calendar,
      hint: t.nav.calendarHint,
      icon: CalendarDays,
      count: brandHistory.length,
      guestLocked: isGuest,
    },
  ];

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-hairline bg-white">
      {onClose && (
        <div className="flex h-14 items-center justify-between border-b border-hairline px-4 lg:hidden">
          <span className="text-sm font-semibold text-ink">BrandRail</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-muted hover:bg-segment hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-3 py-4">
        <div className="mb-4">
          <Link
            href="/overview"
            onClick={onNavigate}
            aria-current={pathname === "/overview" ? "page" : undefined}
            className={`flex min-h-[42px] items-center justify-between rounded-xl px-3 py-2 text-[13.5px] transition ${
              pathname === "/overview"
                ? "bg-rail-soft font-semibold text-rail-ink"
                : "font-medium text-muted hover:bg-subtle hover:text-ink"
            }`}
          >
            <span className="flex items-center gap-3">
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                  pathname === "/overview"
                    ? "bg-white text-rail shadow-sm"
                    : "bg-subtle text-muted"
                }`}
              >
                <LayoutGrid aria-hidden="true" className="h-4 w-4" />
              </span>
              <span>{t.nav.overview}</span>
            </span>
          </Link>
        </div>

        <div className="mb-2 px-3 text-xs font-medium text-muted">
          {t.nav.workflow}
        </div>
        <nav aria-label="Workspace modules" className="space-y-1">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={isActive ? "page" : undefined}
                className={`flex min-h-[46px] items-center justify-between rounded-xl px-3 py-2 transition ${
                  isActive
                    ? "bg-rail-soft text-rail-ink"
                    : item.guestLocked
                    ? "text-muted/70 hover:bg-subtle hover:text-ink"
                    : "text-muted hover:bg-subtle hover:text-ink"
                }`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                      isActive
                        ? "bg-white text-rail shadow-sm"
                        : "bg-subtle text-muted"
                    }`}
                  >
                    <Icon aria-hidden="true" className="h-4 w-4" />
                  </span>
                  <span className="min-w-0">
                    <span
                      className={`block truncate text-[13.5px] leading-tight ${
                        isActive ? "font-semibold text-rail-ink" : "font-medium"
                      }`}
                    >
                      {item.label}
                    </span>
                    <span className="mt-0.5 block truncate text-[11.5px] text-muted">
                      {item.hint}
                    </span>
                  </span>
                </span>
                {item.guestLocked ? (
                  <Lock
                    className="ml-2 h-3.5 w-3.5 shrink-0 text-muted/70"
                    aria-hidden="true"
                  />
                ) : item.count !== undefined ? (
                  <span
                    className={`ml-2 rounded-full px-2 py-0.5 font-mono text-[11px] ${
                      isActive
                        ? "bg-rail-soft font-semibold text-rail-ink"
                        : "text-muted"
                    }`}
                  >
                    {item.count}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="my-5 border-t border-hairline" />

        {/* Brands Collection */}
        <div>
          <div className="mb-2 flex items-center justify-between px-3">
            <span className="text-xs font-medium text-muted">
              {t.nav.brands}{" "}
              {!isPro ? `(${state.brands.length}/1)` : `(${state.brands.length})`}
            </span>
            <button
              type="button"
              onClick={openNewBrandModal}
              title={canCreateBrand ? "New brand" : "Upgrade to add more brands"}
              aria-label="Create new brand"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-muted transition hover:bg-white hover:text-ink"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-1">
            {state.brands.map((brand) => {
              const selected = brand.id === activeBrand.id;
              const label = brand.name.trim() || t.nav.untitledBrand;
              const initials = (brand.name.trim() || "BR")
                .split(/\s+/)
                .slice(0, 2)
                .map((w) => w[0]?.toUpperCase() ?? "")
                .join("");
              return (
                <button
                  key={brand.id}
                  type="button"
                  onClick={() => {
                    switchBrand(brand.id);
                    onNavigate?.();
                  }}
                  aria-pressed={selected}
                  className={`flex min-h-[40px] w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[13.5px] transition ${
                    selected
                      ? "bg-subtle font-semibold text-ink ring-1 ring-hairline"
                      : "text-muted hover:bg-subtle/70 hover:text-ink"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
                        selected
                          ? "bg-rail text-white"
                          : "bg-segment text-ink"
                      }`}
                    >
                      {initials}
                    </span>
                    <span className="truncate">{label}</span>
                  </span>
                  <span className="ml-2 font-mono text-[11px] text-muted">
                    {brand.primaryLanguage === "both"
                      ? "ID/EN"
                      : brand.primaryLanguage.toUpperCase()}
                  </span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={openNewBrandModal}
              className="flex min-h-[38px] w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[13px] text-muted transition hover:bg-white/60 hover:text-ink"
            >
              <span className="inline-flex items-center gap-2">
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                {t.nav.newBrand}
              </span>
              {!canCreateBrand && (
                <span className="inline-flex items-center gap-1 rounded-full bg-rail-soft px-2 py-0.5 text-[10px] font-semibold text-rail-ink">
                  <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                  Pro
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Clean Plan & Usage Footer */}
      <div className="border-t border-hairline px-4 py-4">
        {isGuest ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-amber-950">
                {t.header.guest}
              </span>
              <span className="font-mono text-[11px] font-medium text-amber-800">
                {remainingGenerations}/{effectiveGenerationsLimit}
              </span>
            </div>
            <p className="mt-1 text-[11px] leading-snug text-amber-900/90">
              {uiLanguage === "id"
                ? "Anda sedang dalam mode tamu. Masuk untuk membuka semua fitur."
                : "You are browsing in guest mode. Sign in to unlock all features."}
            </p>
            <div
              className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-amber-200/80"
              role="progressbar"
              aria-valuenow={remainingGenerations}
              aria-valuemin={0}
              aria-valuemax={effectiveGenerationsLimit}
              aria-label="Guest content generation quota"
            >
              <div
                className={`h-full rounded-full transition-all ${
                  remainingGenerations === 0 ? "bg-red-700" : "bg-amber-700"
                }`}
                style={{ width: `${usagePercent}%` }}
              />
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-medium text-ink">
                {isPro
                  ? t.nav.proUnlimited
                  : t.nav.freeLeft(
                      remainingGenerations,
                      effectiveGenerationsLimit
                    )}
              </span>
              {!isPro && (
                <button
                  type="button"
                  onClick={() => openUpgradeModal("general")}
                  className="shrink-0 font-semibold text-rail hover:underline"
                >
                  {t.nav.upgrade}
                </button>
              )}
            </div>
            <div
              className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-segment"
              role="progressbar"
              aria-valuenow={isPro ? 100 : remainingGenerations}
              aria-valuemin={0}
              aria-valuemax={isPro ? 100 : effectiveGenerationsLimit}
              aria-label="Content generation quota"
            >
              <div
                className={`h-full rounded-full transition-all ${
                  isPro
                    ? "bg-rail"
                    : remainingGenerations <= 1
                    ? "bg-red-700"
                    : "bg-rail"
                }`}
                style={{ width: `${usagePercent}%` }}
              />
            </div>
          </>
        )}
      </div>
    </aside>
  );
}
