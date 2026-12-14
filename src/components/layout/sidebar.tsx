"use client";

import React, { useState } from "react";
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
  RotateCcw,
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
    persistenceMode,
    remainingGenerations,
    canCreateBrand,
    switchBrand,
    openNewBrandModal,
    openUpgradeModal,
    togglePlanDevMode,
    resetDemoWorkspace,
    t,
  } = useBrandRail();

  const [confirmReset, setConfirmReset] = useState(false);

  const isPro = state.plan === "pro";
  const usagePercent = isPro
    ? 100
    : Math.max(
        0,
        Math.min(100, (remainingGenerations / state.generationsLimit) * 100)
      );

  const navItems: Array<{
    href: string;
    label: string;
    hint: string;
    icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
    count?: number;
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
    },
    {
      href: "/checker",
      label: t.nav.checker,
      hint: t.nav.checkerHint,
      icon: ShieldCheck,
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
    },
  ];

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-hairline bg-subtle">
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
            href="/"
            onClick={onNavigate}
            aria-current={pathname === "/" ? "page" : undefined}
            className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3 py-2 text-[13.5px] transition ${
              pathname === "/"
                ? "bg-white font-semibold text-ink shadow-[0_1px_3px_rgba(24,24,27,0.06)] ring-1 ring-hairline"
                : "font-medium text-muted hover:bg-white/60 hover:text-ink"
            }`}
          >
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                pathname === "/"
                  ? "bg-rail-soft text-rail"
                  : "bg-segment/70 text-muted"
              }`}
            >
              <LayoutGrid aria-hidden="true" className="h-4 w-4" />
            </span>
            <span>{t.nav.overview}</span>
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
                className={`flex min-h-[48px] items-center justify-between rounded-xl px-3 py-2 transition ${
                  isActive
                    ? "bg-white text-ink shadow-[0_1px_3px_rgba(24,24,27,0.06)] ring-1 ring-hairline"
                    : "text-muted hover:bg-white/60 hover:text-ink"
                }`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      isActive
                        ? "bg-rail-soft text-rail"
                        : "bg-segment/70 text-muted"
                    }`}
                  >
                    <Icon aria-hidden="true" className="h-4 w-4" />
                  </span>
                  <span className="min-w-0">
                    <span
                      className={`block truncate text-[13.5px] leading-tight ${
                        isActive ? "font-semibold text-ink" : "font-medium"
                      }`}
                    >
                      {item.label}
                    </span>
                    <span className="mt-0.5 block truncate text-[11.5px] text-muted">
                      {item.hint}
                    </span>
                  </span>
                </span>
                {item.count !== undefined && (
                  <span
                    className={`ml-2 rounded-full px-2 py-0.5 font-mono text-[11px] ${
                      isActive
                        ? "bg-rail-soft font-semibold text-rail-ink"
                        : "text-muted"
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="my-5 border-t border-hairline" />

        {/* Brands Collection */}
        <div>
          <div className="mb-2 flex items-center justify-between px-3">
            <span className="text-xs font-medium text-muted">
              {t.nav.brands} {!isPro ? `(${state.brands.length}/1)` : `(${state.brands.length})`}
            </span>
            <button
              type="button"
              onClick={openNewBrandModal}
              title={canCreateBrand ? "New Brand" : "Upgrade to add more brands"}
              aria-label="Create new brand"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-muted transition hover:bg-white hover:text-ink"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-1">
            {state.brands.map((brand) => {
              const selected = brand.id === activeBrand.id;
              const initials = (brand.name || "BR")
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
                      ? "bg-white font-semibold text-ink shadow-[0_1px_2px_rgba(24,24,27,0.05)] ring-1 ring-hairline"
                      : "text-muted hover:bg-white/60 hover:text-ink"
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
                    <span className="truncate">{brand.name}</span>
                  </span>
                  <span className="ml-2 font-mono text-[11px] text-muted">
                    {brand.primaryLanguage === "both"
                      ? "EN/ID"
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

      {/* Soft Utility Footer */}
      <div className="space-y-3 border-t border-hairline px-4 py-3.5">
        <div>
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-ink">
              {isPro
                ? t.nav.proUnlimited
                : t.nav.freeLeft(remainingGenerations, state.generationsLimit)}
            </span>
            {!isPro && (
              <button
                type="button"
                onClick={() => openUpgradeModal("general")}
                className="font-semibold text-rail hover:underline"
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
            aria-valuemax={isPro ? 100 : state.generationsLimit}
            aria-label="Monthly generation quota"
          >
            <div
              className={`h-full rounded-full transition-all ${
                isPro
                  ? "bg-rail"
                  : remainingGenerations <= 2
                  ? "bg-red-700"
                  : "bg-rail"
              }`}
              style={{ width: `${usagePercent}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="text-xs text-muted">
            Dev:{" "}
            <span className="font-mono text-[11px] text-ink">
              {persistenceMode === "supabase" ? "supabase" : "local"}
            </span>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={isPro}
            aria-label="Dev Mode: Toggle Free or Pro Plan"
            onClick={togglePlanDevMode}
            className={`relative inline-flex h-6 w-16 items-center rounded-full border p-0.5 text-[10px] font-semibold transition ${
              isPro
                ? "border-rail bg-rail text-white"
                : "border-control bg-white text-ink"
            }`}
          >
            <span className={`flex-1 text-center ${isPro ? "pr-3.5" : "pl-3.5"}`}>
              {isPro ? "PRO" : "FREE"}
            </span>
            <span
              aria-hidden="true"
              className={`absolute h-4 w-4 rounded-full bg-white shadow transition-transform ${
                isPro ? "translate-x-[42px]" : "translate-x-0.5"
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between border-t border-hairline pt-2.5 text-xs">
          {confirmReset ? (
            <div className="flex w-full items-center justify-between gap-2">
              <span className="text-muted">{t.nav.resetConfirm}</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={async () => {
                    await resetDemoWorkspace();
                    setConfirmReset(false);
                  }}
                  className="rounded-lg bg-red-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-red-800"
                >
                  {t.nav.resetBtn}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="text-muted hover:text-ink"
                >
                  {t.nav.cancel}
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 text-muted transition hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              {t.nav.resetDemo}
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
