"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpenCheck,
  Check,
  Dna,
  FileText,
  PenLine,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { ImportGuidelinesModal } from "@/components/brand-dna/import-guidelines-modal";
import { useBrandRail } from "@/context/brandrail-context";
import { BRAND_ARCHETYPES } from "@/lib/voice-matrix";

export default function OverviewPage() {
  const {
    activeBrand,
    displayBrandName,
    brandGlossaryTerms,
    brandKeyMessages,
    brandForbiddenWords,
    brandHistory,
    totalRulesCount,
    isGuest,
    isPro,
    effectiveGenerationsLimit,
    remainingGenerations,
    uiLanguage,
    t,
  } = useBrandRail();

  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importNotice, setImportNotice] = useState<string | null>(null);
  const isBrandEmpty = !activeBrand.name.trim();
  const isId = uiLanguage === "id";
  const activeArchetype = BRAND_ARCHETYPES.find(
    (a) => a.id === activeBrand.archetypeId
  );

  return (
    <div className="space-y-8">
      {/* Calm Editorial Welcome Header */}
      <section className="flex flex-col gap-5 rounded-xl border border-hairline bg-white p-6 shadow-[0_1px_2px_rgba(24,24,27,0.03)] sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-2xl space-y-1.5">
          {activeArchetype && (
            <span className="inline-block rounded-full bg-subtle px-2.5 py-0.5 text-xs font-medium text-muted">
              {isId ? activeArchetype.nameId : activeArchetype.name}
            </span>
          )}
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            {isBrandEmpty
              ? isId
                ? "Mulai atur workspace brand Anda"
                : "Set up your brand workspace"
              : displayBrandName}
          </h1>
          <p className="text-sm leading-relaxed text-muted">
            {activeBrand.description.trim()
              ? activeBrand.description
              : isId
              ? "Isi profil brand dan nada suara Anda di Brand DNA terlebih dahulu agar setiap audit dan konten sesuai karakter brand."
              : "Add your brand profile and tone settings in Brand DNA first so every audit and generated draft sounds unmistakably yours."}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          {isBrandEmpty ? (
            <Link
              href="/brand-dna?tab=profile"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-rail px-4 text-[13.5px] font-medium text-white transition hover:bg-rail-hover"
            >
              <Dna className="h-4 w-4" aria-hidden="true" />
              {isId ? "Atur Brand DNA" : "Set up Brand DNA"}
            </Link>
          ) : (
            <>
              <Link
                href="/checker"
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-hairline bg-white px-4 text-[13.5px] font-medium text-ink transition hover:bg-subtle"
              >
                <ShieldCheck className="h-4 w-4 text-rail" aria-hidden="true" />
                {t.overview.checkCopy}
              </Link>
              <Link
                href="/studio"
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-rail px-4 text-[13.5px] font-medium text-white transition hover:bg-rail-hover"
              >
                <PenLine className="h-4 w-4" aria-hidden="true" />
                {t.overview.draftContent}
              </Link>
            </>
          )}
        </div>
      </section>

      {importNotice && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900"
        >
          <Check className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
          <span>{importNotice}</span>
        </div>
      )}

      {/* Brand Guideline Auto-Importer Callout */}
      <section
        aria-label={isId ? "Impor panduan brand" : "Import brand guideline"}
        className="flex flex-col gap-4 rounded-xl border border-rail-border/80 bg-rail-soft/45 p-5 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-start gap-3.5">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rail-border/70 bg-white text-rail shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <Upload className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="max-w-2xl">
            <h2 className="text-[15px] font-semibold text-ink">
              {isId
                ? "Sudah punya panduan brand? Tambahkan di sini"
                : "Already have a brand guideline? Add it here"}
            </h2>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">
              {isId
                ? "Unggah file PDF, TXT, atau Markdown brand book Anda, atau tempel 2 sampai 5 contoh caption terbaik. BrandRail otomatis mengisi Brand DNA, persona, dan guardrail."
                : "Upload your PDF, TXT, or Markdown brand book, or paste 2 to 5 approved captions. BrandRail fills in your Brand DNA, persona, and guardrails automatically."}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setImportModalOpen(true)}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-rail px-4 text-[13px] font-semibold text-white transition hover:bg-rail-hover"
        >
          <Upload className="h-4 w-4" aria-hidden="true" />
          {isId ? "Unggah panduan" : "Upload guideline"}
        </button>
      </section>

      {/* Guided 4-Step Workflow Overview */}
      <section aria-label="Brand workflow steps" className="space-y-3.5">
        <div>
          <h2 className="text-base font-semibold text-ink">
            {t.overview.workflowTitle}
          </h2>
          <p className="text-xs text-muted">
            {t.overview.workflowSubtitle}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            href="/brand-dna"
            className="group flex flex-col justify-between rounded-xl border border-hairline bg-white p-5 shadow-[0_1px_2px_rgba(24,24,27,0.03)] transition hover:border-rail"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-rail-soft text-rail">
                  <Dna className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="text-xs font-medium text-muted">
                  {t.overview.step(1)}
                </span>
              </div>
              <div>
                <h3 className="text-[15px] font-semibold text-ink group-hover:text-rail-ink">
                  {t.nav.brandDna}
                </h3>
                <p className="mt-1 text-[13px] leading-relaxed text-muted">
                  {t.overview.dnaDesc}
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between gap-2 border-t border-hairline pt-3.5 text-xs">
              <span className="font-medium text-muted">
                {t.overview.dnaCount(activeBrand.voicePillars.length)}
              </span>
              <span className="shrink-0 whitespace-nowrap font-semibold text-rail-ink">
                {t.overview.dnaCta}
              </span>
            </div>
          </Link>

          <Link
            href="/glossary"
            className="group flex flex-col justify-between rounded-xl border border-hairline bg-white p-5 shadow-[0_1px_2px_rgba(24,24,27,0.03)] transition hover:border-rail"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-rail-soft text-rail">
                  <BookOpenCheck className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="text-xs font-medium text-muted">
                  {t.overview.step(2)}
                </span>
              </div>
              <div>
                <h3 className="text-[15px] font-semibold text-ink group-hover:text-rail-ink">
                  {t.nav.glossary}
                </h3>
                <p className="mt-1 text-[13px] leading-relaxed text-muted">
                  {t.overview.glossaryDesc}
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between gap-2 border-t border-hairline pt-3.5 text-xs">
              <span className="font-medium text-muted">
                {t.overview.glossaryCountPro(totalRulesCount)}
              </span>
              <span className="shrink-0 whitespace-nowrap font-semibold text-rail-ink">
                {t.overview.glossaryCta}
              </span>
            </div>
          </Link>

          <Link
            href="/checker"
            className="group flex flex-col justify-between rounded-xl border border-hairline bg-white p-5 shadow-[0_1px_2px_rgba(24,24,27,0.03)] transition hover:border-rail"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-rail-soft text-rail">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="text-xs font-medium text-muted">
                  {t.overview.step(3)}
                </span>
              </div>
              <div>
                <h3 className="text-[15px] font-semibold text-ink group-hover:text-rail-ink">
                  {t.nav.checker}
                </h3>
                <p className="mt-1 text-[13px] leading-relaxed text-muted">
                  {t.overview.checkerDesc}
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between gap-2 border-t border-hairline pt-3.5 text-xs">
              <span className="font-medium text-muted">
                {t.overview.checkerCount}
              </span>
              <span className="shrink-0 whitespace-nowrap font-semibold text-rail-ink">
                {t.overview.checkerCta}
              </span>
            </div>
          </Link>

          <Link
            href="/studio"
            className="group flex flex-col justify-between rounded-xl border border-hairline bg-white p-5 shadow-[0_1px_2px_rgba(24,24,27,0.03)] transition hover:border-rail"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-rail-soft text-rail">
                  <PenLine className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="text-xs font-medium text-muted">
                  {t.overview.step(4)}
                </span>
              </div>
              <div>
                <h3 className="text-[15px] font-semibold text-ink group-hover:text-rail-ink">
                  {t.nav.studio}
                </h3>
                <p className="mt-1 text-[13px] leading-relaxed text-muted">
                  {t.overview.studioDesc}
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between gap-2 border-t border-hairline pt-3.5 text-xs">
              <span className="font-medium text-muted">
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
              <span className="shrink-0 whitespace-nowrap font-semibold text-rail-ink">
                {t.overview.studioCta}
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* Target User Persona Snapshot */}
      <section
        aria-label={t.persona.overviewCardTitle}
        className="rounded-xl border border-hairline bg-white p-6 shadow-[0_1px_2px_rgba(24,24,27,0.03)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
          <div>
            <h2 className="text-[15px] font-semibold text-ink">
              {t.persona.overviewCardTitle}
            </h2>
            {activeBrand.userPersona?.personaName ? (
              <p className="mt-0.5 text-xs text-muted">
                {activeBrand.userPersona.personaName}
                {activeBrand.userPersona.roleOrSegment
                  ? ` (${activeBrand.userPersona.roleOrSegment})`
                  : ""}
              </p>
            ) : (
              <p className="mt-0.5 text-xs text-muted">
                {t.persona.overviewEmpty}
              </p>
            )}
          </div>
          <Link
            href="/brand-dna?tab=persona"
            className="text-xs font-semibold text-rail-ink hover:underline"
          >
            {activeBrand.userPersona?.personaName
              ? t.persona.overviewEditCta
              : t.persona.overviewSetupCta}
          </Link>
        </div>

        {activeBrand.userPersona?.personaName ? (
          <div className="mt-4 grid gap-5 md:grid-cols-3">
            <div>
              <div className="text-xs font-semibold text-ink">
                {t.persona.goalsHeading}
              </div>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-muted">
                {activeBrand.userPersona.goals.slice(0, 3).map((g, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rail"
                    />
                    <span>{g}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div className="text-xs font-semibold text-ink">
                {t.persona.painPointsHeading}
              </div>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-muted">
                {activeBrand.userPersona.painPoints.slice(0, 3).map((p, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-600"
                    />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <div>
                <div className="text-xs font-semibold text-ink">
                  {t.persona.channelsHeading}
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {activeBrand.userPersona.preferredChannels.map((ch) => (
                    <span
                      key={ch}
                      className="rounded-full bg-subtle px-2.5 py-0.5 text-xs font-medium text-ink"
                    >
                      {ch}
                    </span>
                  ))}
                </div>
              </div>
              {(activeBrand.userPersona.ageRange ||
                activeBrand.userPersona.location) && (
                <p className="text-xs text-muted">
                  {[
                    activeBrand.userPersona.ageRange,
                    activeBrand.userPersona.location,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </p>
              )}
            </div>
          </div>
        ) : null}
      </section>

      {/* Calm, Airy Snapshot Row */}
      <section className="grid gap-6 lg:grid-cols-12">
        {/* Left: Minimal Guardrails Summary */}
        <div className="flex flex-col justify-between rounded-xl border border-hairline bg-white p-6 shadow-[0_1px_2px_rgba(24,24,27,0.03)] lg:col-span-7">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-ink">
                {t.overview.activeGuardrails}
              </h2>
              <Link
                href="/glossary"
                className="text-xs font-semibold text-rail-ink hover:underline"
              >
                {t.overview.manageRules}
              </Link>
            </div>
            <p className="mt-1 text-xs text-muted">
              {t.overview.guardrailsSub(displayBrandName)}
            </p>

            {/* Clean 3-row summary instead of crowded lists & pill walls */}
            <div className="mt-5 divide-y divide-hairline">
              <div className="flex items-center justify-between gap-4 py-3.5">
                <div>
                  <div className="text-sm font-medium text-ink">
                    {t.overview.preferredTerms}
                  </div>
                  <div className="mt-0.5 text-xs text-muted">
                    {brandGlossaryTerms.length > 0
                      ? `"${brandGlossaryTerms[0].preferredTerm}" / "${brandGlossaryTerms[0].avoidedTerm}"`
                      : "-"}
                  </div>
                </div>
                <span className="shrink-0 font-mono text-sm font-semibold text-ink">
                  {brandGlossaryTerms.length}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4 py-3.5">
                <div>
                  <div className="text-sm font-medium text-ink">
                    {t.overview.keyMessages}
                  </div>
                  <div className="mt-0.5 text-xs text-muted">
                    {brandKeyMessages.length > 0
                      ? `"${brandKeyMessages[0].title}"`
                      : "-"}
                  </div>
                </div>
                <span className="shrink-0 font-mono text-sm font-semibold text-ink">
                  {brandKeyMessages.length}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4 py-3.5">
                <div>
                  <div className="text-sm font-medium text-ink">
                    {t.overview.blockedPhrases}
                  </div>
                  <div className="mt-0.5 text-xs text-muted">
                    {brandForbiddenWords.length > 0
                      ? `${brandForbiddenWords
                          .slice(0, 3)
                          .map((f) => `"${f.term}"`)
                          .join(", ")}${
                          brandForbiddenWords.length > 3 ? ", ..." : ""
                        }`
                      : "-"}
                  </div>
                </div>
                <span className="shrink-0 font-mono text-sm font-semibold text-red-700">
                  {brandForbiddenWords.length}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Recent Drafts */}
        <div className="rounded-xl border border-hairline bg-white p-6 shadow-[0_1px_2px_rgba(24,24,27,0.03)] lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-ink">
              {t.overview.recentDrafts}
            </h2>
            <Link
              href="/calendar"
              className="text-xs font-semibold text-rail-ink hover:underline"
            >
              {t.nav.calendar}
            </Link>
          </div>
          <p className="mt-1 text-xs text-muted">
            {t.overview.recentDraftsSub}
          </p>

          {brandHistory.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-subtle text-muted">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="mt-3 text-sm font-medium text-ink">
                {t.overview.noDraftsTitle}
              </p>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted">
                {t.overview.noDraftsDesc}
              </p>
              <Link
                href="/studio"
                className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg bg-rail px-3.5 text-xs font-medium text-white hover:bg-rail-hover"
              >
                {t.overview.startFirstDraft}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-hairline">
              {brandHistory.slice(0, 4).map((draft) => (
                <Link
                  key={draft.id}
                  href={isGuest ? "/studio" : `/calendar/${draft.id}`}
                  className="flex items-center justify-between gap-3 py-3 transition hover:text-rail-ink"
                >
                  <div className="min-w-0">
                    <div className="truncate text-[13.5px] font-medium text-ink">
                      {draft.payload.title}
                    </div>
                    <div className="mt-0.5 text-xs text-muted">
                      {draft.format === "video_script"
                        ? "Video script"
                        : draft.format === "carousel"
                        ? "Carousel"
                        : draft.format === "caption"
                        ? "Caption"
                        : "Single post"}
                    </div>
                  </div>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-muted"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
      <ImportGuidelinesModal
        open={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        onApplied={(msg) => {
          setImportNotice(msg);
          setTimeout(() => setImportNotice(null), 5000);
        }}
      />
    </div>
  );
}
