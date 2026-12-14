"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookOpenCheck,
  CalendarDays,
  Check,
  CheckCircle2,
  Dna,
  PenLine,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { BrandMark } from "@/components/layout/brand-mark";
import { useBrandRail } from "@/context/brandrail-context";

export default function LandingPage() {
  const router = useRouter();
  const { uiLanguage, setUiLanguage, t, authSession, loginAsGuest } =
    useBrandRail();

  const handleTryAsGuest = () => {
    loginAsGuest();
    router.push("/overview");
  };

  const modules = [
    {
      icon: Dna,
      title: t.nav.brandDna,
      desc: t.overview.dnaDesc,
    },
    {
      icon: BookOpenCheck,
      title: t.nav.glossary,
      desc: t.overview.glossaryDesc,
    },
    {
      icon: ShieldCheck,
      title: t.nav.checker,
      desc: t.overview.checkerDesc,
    },
    {
      icon: CalendarDays,
      title: `${t.nav.studio} & ${t.nav.calendar}`,
      desc: t.overview.studioDesc,
    },
  ];

  const freeFeatures =
    uiLanguage === "id"
      ? [
          "1 profil brand aktif",
          "4 slider Brand DNA & live preview 0ms",
          "Hingga 25 aturan glosarium & kata terlarang",
          "10 generasi AI gratis per bulan",
          "Copy Checker & Kalender Copy",
        ]
      : [
          "1 active brand profile",
          "4 voice sliders & instant 0ms live preview",
          "Up to 25 glossary & forbidden word rules",
          "10 free AI generations per month",
          "Copy Checker & Copy Calendar included",
        ];

  const proFeatures =
    uiLanguage === "id"
      ? [
          "Profil brand tanpa batas untuk banyak klien",
          "Aturan glosarium, pesan kunci & daftar blokir tanpa batas",
          "Generasi Studio Konten & audit AI tanpa batas",
          "Dukungan output Bahasa Indonesia & Inggris",
          "Kalender Copy multi-kanal & tim",
        ]
      : [
          "Unlimited brand profiles for agencies & teams",
          "Unlimited glossary terms, key messages & blocked words",
          "Unlimited Content Studio drafts & AI alignment audits",
          "Bilingual Indonesian & English copy output",
          "Multi-channel Copy Calendar workspace",
        ];

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Editorial Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-hairline bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <BrandMark className="h-7 w-7" />
            <span className="text-[16px] font-semibold tracking-tight text-ink">
              BrandRail
            </span>
          </Link>

          <nav
            aria-label="Landing navigation"
            className="hidden items-center gap-7 text-[13.5px] font-medium text-muted md:flex"
          >
            <a href="#features" className="transition hover:text-ink">
              {t.landing.navFeatures}
            </a>
            <a href="#workflow" className="transition hover:text-ink">
              {t.landing.navWorkflow}
            </a>
            <a href="#pricing" className="transition hover:text-ink">
              {t.landing.navPricing}
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <div
              role="group"
              aria-label="Interface language"
              className="inline-flex h-9 items-center rounded-lg border border-hairline bg-subtle p-0.5"
            >
              <button
                type="button"
                onClick={() => setUiLanguage("en")}
                aria-pressed={uiLanguage === "en"}
                className={`h-full rounded-md px-2.5 text-xs font-semibold transition ${
                  uiLanguage === "en"
                    ? "bg-white text-ink shadow-sm"
                    : "text-muted hover:text-ink"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setUiLanguage("id")}
                aria-pressed={uiLanguage === "id"}
                className={`h-full rounded-md px-2.5 text-xs font-semibold transition ${
                  uiLanguage === "id"
                    ? "bg-white text-ink shadow-sm"
                    : "text-muted hover:text-ink"
                }`}
              >
                ID
              </button>
            </div>

            {authSession ? (
              <Link
                href="/overview"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-rail px-4 text-[13px] font-semibold text-white transition hover:bg-rail-hover"
              >
                {t.landing.openWorkspace}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden h-9 items-center rounded-lg border border-hairline bg-white px-3.5 text-[13px] font-medium text-ink transition hover:bg-subtle sm:inline-flex"
                >
                  {t.landing.signIn}
                </Link>
                <button
                  type="button"
                  onClick={handleTryAsGuest}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-rail px-4 text-[13px] font-semibold text-white transition hover:bg-rail-hover"
                >
                  {t.landing.tryGuest}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 sm:pt-20 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-rail-border bg-rail-soft px-3.5 py-1 text-xs font-semibold text-rail-ink">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {t.landing.heroTag}
              </div>

              <h1 className="text-4xl font-semibold leading-[1.12] tracking-tight text-ink sm:text-5xl">
                {t.landing.heroTitle}
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-muted sm:text-[17px]">
                {t.landing.heroSubtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleTryAsGuest}
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-rail px-5 text-sm font-semibold text-white transition hover:bg-rail-hover"
                >
                  <UserCheck className="h-4 w-4" aria-hidden="true" />
                  {t.landing.heroPrimaryCta}
                </button>
                <Link
                  href="/login"
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-hairline bg-white px-5 text-sm font-semibold text-ink transition hover:bg-subtle"
                >
                  {t.landing.heroSecondaryCta}
                  <ArrowRight className="h-4 w-4 text-muted" aria-hidden="true" />
                </Link>
              </div>

              <p className="text-xs text-muted">{t.landing.heroFootnote}</p>
            </div>

            {/* Authentic Product UI Preview Card */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-hairline bg-white p-5 shadow-[0_12px_36px_rgba(24,24,27,0.06)] sm:p-6">
                <div className="flex items-center justify-between border-b border-hairline pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-rail text-[11px] font-semibold text-white">
                      NK
                    </span>
                    <div>
                      <div className="text-sm font-semibold text-ink">
                        NusaKasir
                      </div>
                      <div className="text-[11px] text-muted">
                        The Witty Neighbor · EN / ID
                      </div>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    100% On-Brand
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  <div className="rounded-xl border border-hairline bg-subtle/60 p-4">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                      Guardrail Check
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-ink">
                      &ldquo;Jam 10 malam mestinya waktu istirahat, bukan lembur
                      rekap struk. Bersama{" "}
                      <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-semibold text-emerald-900">
                        Rekan Mitra
                      </span>
                      , tutup buku selesai dalam 5 menit dengan{" "}
                      <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-semibold text-emerald-900">
                        Biaya Layanan Transparan
                      </span>
                      .&rdquo;
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="rounded-xl border border-hairline bg-canvas p-3">
                      <div className="font-medium text-muted">
                        Terminology enforced
                      </div>
                      <div className="mt-1 font-semibold text-ink">
                        Rekan Mitra{" "}
                        <span className="font-normal text-red-700 line-through">
                          User
                        </span>
                      </div>
                    </div>
                    <div className="rounded-xl border border-hairline bg-canvas p-3">
                      <div className="font-medium text-muted">
                        Blocked claims
                      </div>
                      <div className="mt-1 font-mono text-[11px] font-semibold text-red-700">
                        0 violations found
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section
          id="features"
          className="border-t border-hairline bg-white py-16 sm:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                {t.landing.workflowHeading}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
                {t.landing.workflowSub}
              </p>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {modules.map((mod) => {
                const Icon = mod.icon;
                return (
                  <div
                    key={mod.title}
                    className="rounded-2xl border border-hairline bg-canvas/50 p-5 transition hover:border-rail"
                  >
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-rail-soft text-rail">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 text-[15px] font-semibold text-ink">
                      {mod.title}
                    </h3>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
                      {mod.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works Strip */}
        <section id="workflow" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-5 md:grid-cols-3">
            {[
              {
                num: "01",
                title:
                  uiLanguage === "id"
                    ? "Kalibrasi Brand DNA"
                    : "Calibrate Brand DNA",
                desc:
                  uiLanguage === "id"
                    ? "Kunci arketipe, atur 4 slider nada suara, dan lihat preview copy secara instan."
                    : "Lock your archetype, tune 4 tone sliders, and preview real copy instantaneously.",
              },
              {
                num: "02",
                title:
                  uiLanguage === "id"
                    ? "Tetapkan Aturan & Cek Copy"
                    : "Enforce Rules & Check Copy",
                desc:
                  uiLanguage === "id"
                    ? "Simpan istilah resmi dan kata terlarang, lalu pindai draf apa pun sebelum tayang."
                    : "Store preferred terms and forbidden claims, then audit any draft before publishing.",
              },
              {
                num: "03",
                title:
                  uiLanguage === "id"
                    ? "Buat & Jadwalkan Konten"
                    : "Generate & Schedule Content",
                desc:
                  uiLanguage === "id"
                    ? "Buat skrip video, carousel, atau caption dan simpan langsung ke Kalender Copy."
                    : "Draft video scripts, carousels, or captions and save them straight to your Copy Calendar.",
              },
            ].map((step) => (
              <div
                key={step.num}
                className="rounded-2xl border border-hairline bg-white p-6"
              >
                <span className="font-mono text-xs font-semibold text-rail">
                  {step.num}
                </span>
                <h3 className="mt-2 text-base font-semibold text-ink">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Pricing Section */}
        <section
          id="pricing"
          className="border-t border-hairline bg-white py-16 sm:py-20"
        >
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                {t.landing.pricingHeading}
              </h2>
              <p className="mt-2 text-sm text-muted sm:text-base">
                {t.landing.pricingSub}
              </p>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-2">
              <div className="flex flex-col justify-between rounded-2xl border border-hairline bg-canvas/40 p-6">
                <div>
                  <div className="text-sm font-semibold text-ink">
                    {t.landing.freeTitle}
                  </div>
                  <div className="mt-2 text-3xl font-semibold tracking-tight text-ink">
                    {t.landing.freePrice}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-muted">
                    {t.landing.freeDesc}
                  </p>
                  <ul className="mt-6 space-y-2.5 text-sm text-ink">
                    {freeFeatures.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-rail"
                          aria-hidden="true"
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={handleTryAsGuest}
                  className="mt-8 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-control bg-white px-4 text-sm font-semibold text-ink transition hover:bg-subtle"
                >
                  {t.landing.freeCta}
                </button>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border-2 border-rail bg-white p-6 shadow-sm">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-rail-ink">
                      {t.landing.proTitle}
                    </span>
                    <span className="rounded-full bg-rail-soft px-2.5 py-0.5 text-[11px] font-semibold text-rail-ink">
                      Most popular
                    </span>
                  </div>
                  <div className="mt-2 text-3xl font-semibold tracking-tight text-ink">
                    {t.landing.proPrice}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-muted">
                    {t.landing.proDesc}
                  </p>
                  <ul className="mt-6 space-y-2.5 text-sm text-ink">
                    {proFeatures.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-rail"
                          aria-hidden="true"
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={handleTryAsGuest}
                  className="mt-8 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-rail px-4 text-sm font-semibold text-white transition hover:bg-rail-hover"
                >
                  <PenLine className="h-4 w-4" aria-hidden="true" />
                  {t.landing.proCta}
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Minimal Editorial Footer */}
      <footer className="border-t border-hairline bg-canvas py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-muted sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <BrandMark className="h-5 w-5" />
            <span className="font-semibold text-ink">BrandRail</span>
            <span>· {t.landing.footerNote}</span>
          </div>
          <div className="flex items-center gap-5">
            <Link href="/login" className="hover:text-ink">
              {t.landing.signIn}
            </Link>
            <button
              type="button"
              onClick={handleTryAsGuest}
              className="font-medium text-rail-ink hover:underline"
            >
              {t.landing.tryGuest}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
