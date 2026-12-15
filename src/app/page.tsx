"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpenCheck,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  Dna,
  Globe,
  Lock,
  PenLine,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Wand2,
} from "lucide-react";
import { BrandMark } from "@/components/layout/brand-mark";
import { useBrandRail } from "@/context/brandrail-context";

type HeroDemoMode = "before" | "after";

export default function LandingPage() {
  const router = useRouter();
  const { uiLanguage, setUiLanguage, t, authSession, loginAsGuest } =
    useBrandRail();

  const [heroMode, setHeroMode] = useState<HeroDemoMode>("after");
  const [activeStep, setActiveStep] = useState<number>(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const isId = uiLanguage === "id";

  const handleTryAsGuest = () => {
    loginAsGuest();
    router.push("/overview");
  };

  const sliderPreviewItems = isId
    ? [
        { left: "Formal", right: "Kasual", pct: "75%" },
        { left: "Serius", right: "Playful", pct: "60%" },
        { left: "Hormat", right: "Tegas", pct: "35%" },
      ]
    : [
        { left: "Formal", right: "Casual", pct: "75%" },
        { left: "Serious", right: "Playful", pct: "60%" },
        { left: "Respectful", right: "Direct", pct: "35%" },
      ];

  const glossaryPreviewPairs = isId
    ? [
        { prefer: "Rekan Mitra", avoid: "User" },
        { prefer: "Biaya Layanan Transparan", avoid: "Gratis Selamanya" },
      ]
    : [
        { prefer: "Partner", avoid: "User" },
        { prefer: "Transparent Pricing", avoid: "Free Forever" },
      ];

  const blockedPreviewWords = isId
    ? ["dijamin 100%", "termurah", "nomor 1", "auto cuan"]
    : ["100% guaranteed", "cheapest", "#1 rated", "instant profit"];

  const calendarPreviewSlots = isId
    ? [
        {
          day: "Sen 14",
          tag: "Skrip video",
          title: "Rilis produk baru",
          dot: "bg-emerald-600",
        },
        {
          day: "Rab 16",
          tag: "Carousel",
          title: "5 tips untuk pelanggan",
          dot: "bg-rail",
        },
        {
          day: "Jum 18",
          tag: "Single post",
          title: "Promo akhir pekan",
          dot: "bg-muted",
        },
      ]
    : [
        {
          day: "Mon 14",
          tag: "Video script",
          title: "New product launch",
          dot: "bg-emerald-600",
        },
        {
          day: "Wed 16",
          tag: "Carousel",
          title: "5 quick customer tips",
          dot: "bg-rail",
        },
        {
          day: "Fri 18",
          tag: "Single post",
          title: "Weekend promo post",
          dot: "bg-muted",
        },
      ];

  const walkthroughSteps = isId
    ? [
        {
          num: "01",
          title: "Kalibrasi Brand DNA",
          duration: "2 menit",
          desc: "Kunci arketipe brand, atur 4 slider nada suara, dan baca perubahan contoh copy secara langsung sebelum mulai menulis.",
          previewTitle: "Kalibrasi nada suara",
          previewBadge: "Arketipe terkunci",
          metrics: [
            { label: "Formal ke Kasual", value: "4 / 5" },
            { label: "Serius ke Playful", value: "3 / 5" },
            { label: "Tenang ke Ekspresif", value: "3 / 5" },
            { label: "Hormat ke Tegas", value: "2 / 5" },
          ],
          sample:
            "Masih lembur rekap struk tiap malam? Bersama NusaKasir, tutup buku selesai dalam 5 menit.",
        },
        {
          num: "02",
          title: "Susun glosarium dan daftar blokir",
          duration: "3 menit",
          desc: "Simpan istilah resmi (misal Rekan Mitra, bukan User), keunggulan produk, serta klaim terlarang dalam Bahasa Indonesia maupun Inggris.",
          previewTitle: "Glosarium dan guardrail",
          previewBadge: "16 aturan aktif",
          metrics: [
            { label: "Istilah pilihan", value: "Rekan Mitra" },
            { label: "Hindari", value: "User" },
            { label: "Diblokir", value: "dijamin 100%, termurah" },
            { label: "Bahasa", value: "Indonesia & Inggris" },
          ],
          sample:
            "Setiap kata terlarang dan istilah lama langsung ditandai otomatis sebelum konten dipublikasikan.",
        },
        {
          num: "03",
          title: "Audit copy di Cek kesesuaian",
          duration: "30 detik",
          desc: "Tempel caption, headline iklan, atau balasan chat apa pun untuk memeriksa skor kesesuaian Brand DNA sekaligus mendapatkan rekomendasi revisi.",
          previewTitle: "Audit kesesuaian brand",
          previewBadge: "Skor 94 / 100",
          metrics: [
            { label: "Pemindai guardrail", value: "0 pelanggaran" },
            { label: "Nada suara", value: "Selaras" },
            { label: "Kejelasan pesan", value: "Tinggi" },
            { label: "Revisi siap pakai", value: "Salin 1 klik" },
          ],
          sample:
            "Audit otomatis memeriksa kesesuaian arketipe, 4 dimensi suara, dan aturan glosarium sekaligus.",
        },
        {
          num: "04",
          title: "Buat dan jadwalkan di Kalender copy",
          duration: "1 menit",
          desc: "Hasilkan skrip video, carousel, atau single post yang patuh guardrail, lalu simpan langsung ke Kalender Copy per tanggal dan kanal.",
          previewTitle: "Studio dan kalender copy",
          previewBadge: "Terjadwal",
          metrics: [
            { label: "Format", value: "Video, Carousel, Post" },
            { label: "Kanal", value: "IG, TikTok, LinkedIn" },
            { label: "Status", value: "Draf, Terjadwal, Tayang" },
            { label: "Guardrail", value: "Perbaikan 1 klik" },
          ],
          sample:
            "Semua naskah yang selesai dibuat langsung tersimpan rapi dan dapat dijadwal ulang kapan saja.",
        },
      ]
    : [
        {
          num: "01",
          title: "Calibrate Brand DNA",
          duration: "2 mins",
          desc: "Lock your brand archetype, tune 4 voice dimension sliders, and read real copy previews update immediately before writing a single draft.",
          previewTitle: "Voice tone calibration",
          previewBadge: "Archetype locked",
          metrics: [
            { label: "Formal to Casual", value: "4 / 5" },
            { label: "Serious to Playful", value: "3 / 5" },
            { label: "Calm to Expressive", value: "3 / 5" },
            { label: "Respectful to Direct", value: "2 / 5" },
          ],
          sample:
            "Still working overtime to reconcile daily sales? Close your register cleanly in 5 minutes with NusaKasir.",
        },
        {
          num: "02",
          title: "Set glossary and forbidden rules",
          duration: "3 mins",
          desc: "Define preferred terminology (such as Partner instead of User), reusable selling points, and strictly blocked claims in English and Indonesian.",
          previewTitle: "Glossary and guardrails",
          previewBadge: "16 active rules",
          metrics: [
            { label: "Preferred term", value: "Partner" },
            { label: "Avoided term", value: "User" },
            { label: "Blocked claims", value: "100% guaranteed, cheapest" },
            { label: "Copy output", value: "English & Indonesian" },
          ],
          sample:
            "Every forbidden phrase and off-brand term is caught automatically before your copy goes live.",
        },
        {
          num: "03",
          title: "Audit any draft in Copy checker",
          duration: "30 secs",
          desc: "Paste any caption, ad headline, or email to score its alignment against your Brand DNA and get an instant on-brand rewrite.",
          previewTitle: "Brand alignment audit",
          previewBadge: "Score 94 / 100",
          metrics: [
            { label: "Guardrail scan", value: "0 violations" },
            { label: "Voice match", value: "Aligned" },
            { label: "Clarity", value: "High" },
            { label: "Rewrite", value: "1-click copy" },
          ],
          sample:
            "Combines instant terminology scanning with full Brand DNA voice scoring and rewrite suggestions.",
        },
        {
          num: "04",
          title: "Draft and schedule in Copy calendar",
          duration: "1 min",
          desc: "Generate video scripts, carousels, or single posts with automatic guardrail checks, then save straight into your monthly Copy Calendar.",
          previewTitle: "Studio and copy calendar",
          previewBadge: "Scheduled",
          metrics: [
            { label: "Formats", value: "Video, Carousel, Post" },
            { label: "Channels", value: "IG, TikTok, LinkedIn" },
            { label: "Workflow", value: "Draft, Scheduled, Published" },
            { label: "Guardrails", value: "1-click Auto-fix" },
          ],
          sample:
            "Every approved piece of copy stays organized by date, channel, and publish status in one calm calendar.",
        },
      ];

  const faqs = isId
    ? [
        {
          q: "Apakah saya harus mendaftar akun untuk mencoba BrandRail?",
          a: "Tidak perlu. Pilih 'Coba sebagai Tamu' untuk langsung masuk ke workspace lengkap dengan data brand contoh, sehingga Anda bisa mencoba Brand DNA, Glosarium, Copy Checker, Studio Konten, dan Kalender Copy secara langsung.",
        },
        {
          q: "Apakah BrandRail mendukung Bahasa Indonesia dan Bahasa Inggris?",
          a: "Ya. Baik bahasa antarmuka (pilihan EN | ID di pojok kanan atas) maupun bahasa output copy brand dapat diatur ke Bahasa Indonesia, Bahasa Inggris, atau keduanya sekaligus.",
        },
        {
          q: "Bagaimana cara kerja Guardrail Scanner?",
          a: "Setiap kali Anda menempel draf di Copy Checker atau menghasilkan konten di Studio Konten, BrandRail langsung memeriksa teks terhadap seluruh istilah yang dihindari dan daftar kata terlarang, menyorot pelanggaran, lalu menyediakan tombol perbaikan 1 klik.",
        },
        {
          q: "Cocok untuk siapa BrandRail ini?",
          a: "BrandRail dirancang untuk agensi konten, copywriter lepas, dan tim marketing internal yang ingin menjaga konsistensi nada suara di berbagai kanal dan penulis.",
        },
      ]
    : [
        {
          q: "Do I need to create an account to try BrandRail?",
          a: "No. Choose 'Try as Guest' to jump straight into a pre-loaded workspace where you can explore Brand DNA, Glossary & Rules, Copy Checker, Content Studio, and Copy Calendar right away.",
        },
        {
          q: "Does BrandRail support both English and Indonesian brands?",
          a: "Yes. Both the workspace interface (top-right EN | ID toggle) and your brand's copy output language can be set to Indonesian, English, or English & Indonesian side by side.",
        },
        {
          q: "How does the Guardrail Scanner work?",
          a: "Whenever you paste copy in Copy Checker or generate drafts in Content Studio, BrandRail checks your text immediately against avoided terms and forbidden words, highlights every mismatch inline, and offers 1-click Auto-fix.",
        },
        {
          q: "Who is BrandRail built for?",
          a: "BrandRail is built for creative agencies, freelance copywriters, and in-house brand teams who need every caption, script, and carousel to sound unmistakably on-brand.",
        },
      ];

  const freeFeatures = isId
    ? [
        "1 profil brand aktif",
        "4 slider Brand DNA dengan preview langsung",
        "Hingga 25 aturan glosarium & kata terlarang",
        "10 generasi konten AI gratis per bulan",
        "Copy Checker & Kalender Copy",
      ]
    : [
        "1 active brand profile",
        "4 voice sliders with instant live preview",
        "Up to 25 glossary & forbidden rules",
        "10 free AI content generations per month",
        "Copy Checker & Copy Calendar included",
      ];

  const proFeatures = isId
    ? [
        "Profil brand tanpa batas untuk banyak klien",
        "Aturan glosarium, pesan kunci & daftar blokir tanpa batas",
        "Generasi Studio Konten & audit Brand DNA tanpa batas",
        "Output bilingual Bahasa Indonesia & Inggris",
        "Kalender Copy multi-kanal",
      ]
    : [
        "Unlimited brand profiles for agencies & clients",
        "Unlimited glossary terms, key messages & blocked words",
        "Unlimited Content Studio drafts & Brand DNA audits",
        "Bilingual Indonesian & English copy output",
        "Multi-channel Copy Calendar workspace",
      ];

  const currentStep = walkthroughSteps[activeStep] ?? walkthroughSteps[0];

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-hairline bg-canvas/90 backdrop-blur-md">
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
            <a href="#faq" className="transition hover:text-ink">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <div
              role="group"
              aria-label="Interface language"
              className="inline-flex h-9 items-center rounded-lg border border-hairline bg-white p-0.5"
            >
              <button
                type="button"
                onClick={() => setUiLanguage("en")}
                aria-pressed={uiLanguage === "en"}
                className={`h-full rounded-md px-2.5 text-xs font-semibold transition ${
                  uiLanguage === "en"
                    ? "bg-subtle text-ink"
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
                    ? "bg-subtle text-ink"
                    : "text-muted hover:text-ink"
                }`}
              >
                ID
              </button>
            </div>

            {authSession ? (
              <Link
                href="/overview"
                className="inline-flex h-9 items-center rounded-lg bg-rail px-4 text-[13px] font-semibold text-white transition hover:bg-rail-hover"
              >
                {t.landing.openWorkspace}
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
                  className="inline-flex h-9 items-center rounded-lg bg-rail px-4 text-[13px] font-semibold text-white transition hover:bg-rail-hover"
                >
                  {t.landing.tryGuest}
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        {/* 1. Framed Editorial Split Hero with Calm Warm-Stone Interactive Workbench */}
        <section className="mx-auto max-w-6xl px-4 pb-12 pt-8 sm:px-6 sm:pt-12 lg:px-8">
          <div className="overflow-hidden rounded-3xl border border-hairline bg-white shadow-[0_12px_36px_rgba(24,24,27,0.04)]">
            <div className="grid lg:grid-cols-12">
              {/* Left Editorial Copy */}
              <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-6 lg:p-12">
                <div className="space-y-6">
                  <div className="inline-flex items-center gap-2 rounded-full border border-hairline bg-subtle px-3 py-1 text-xs font-medium text-ink">
                    <span
                      className="h-2 w-2 rounded-full bg-rail"
                      aria-hidden="true"
                    />
                    {t.landing.heroTag}
                  </div>

                  <h1 className="text-3xl font-semibold leading-[1.12] tracking-tight text-ink sm:text-[42px]">
                    {t.landing.heroTitle}
                  </h1>

                  <p className="max-w-lg text-[15px] leading-relaxed text-muted sm:text-base">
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
                      className="inline-flex h-11 items-center rounded-xl border border-hairline bg-canvas px-5 text-sm font-semibold text-ink transition hover:bg-subtle"
                    >
                      {t.landing.heroSecondaryCta}
                    </Link>
                  </div>
                </div>

                <div className="mt-8 flex items-center gap-2 border-t border-hairline pt-5 text-xs text-muted">
                  <Check className="h-3.5 w-3.5 text-rail" aria-hidden="true" />
                  <span>{t.landing.heroFootnote}</span>
                </div>
              </div>

              {/* Right Interactive Guardrail Workbench (Soft Warm Stone for Comfortable Reading) */}
              <div className="flex flex-col justify-between border-t border-hairline bg-[#F2F1EC] p-6 sm:p-8 lg:col-span-6 lg:border-l lg:border-t-0 lg:p-10">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-rail text-xs font-semibold text-white">
                      NK
                    </span>
                    <div>
                      <div className="text-sm font-semibold text-ink">
                        NusaKasir
                      </div>
                      <div className="text-xs text-muted">
                        The Witty Neighbor ({isId ? "ID / EN" : "EN / ID"})
                      </div>
                    </div>
                  </div>

                  {/* Interactive Before / After Toggle */}
                  <div
                    role="group"
                    aria-label="Preview guardrail transformation"
                    className="inline-flex rounded-lg border border-hairline bg-white p-0.5 text-xs shadow-sm"
                  >
                    <button
                      type="button"
                      onClick={() => setHeroMode("before")}
                      aria-pressed={heroMode === "before"}
                      className={`rounded-md px-3 py-1 font-medium transition ${
                        heroMode === "before"
                          ? "bg-red-50 text-red-800"
                          : "text-muted hover:text-ink"
                      }`}
                    >
                      {isId ? "Sebelum" : "Off-Brand"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeroMode("after")}
                      aria-pressed={heroMode === "after"}
                      className={`rounded-md px-3 py-1 font-medium transition ${
                        heroMode === "after"
                          ? "bg-rail text-white"
                          : "text-muted hover:text-ink"
                      }`}
                    >
                      {isId ? "Sesudah" : "On-Brand"}
                    </button>
                  </div>
                </div>

                {/* Elevated White Reading Sheet inside Warm Stone Workbench */}
                <div className="my-6 rounded-2xl border border-hairline bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-muted">
                      {isId ? "Pemindai guardrail" : "Guardrail scanner"}
                    </span>
                    {heroMode === "before" ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-800">
                        <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                        {isId ? "3 pelanggaran" : "3 violations"}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {isId ? "100% Sesuai Brand" : "100% On-Brand"}
                      </span>
                    )}
                  </div>

                  {isId ? (
                    heroMode === "before" ? (
                      <p className="mt-3.5 text-[15px] leading-relaxed text-ink">
                        &ldquo;Halo{" "}
                        <span className="rounded bg-red-100 px-1.5 py-0.5 font-medium text-red-900 underline decoration-red-500 decoration-wavy">
                          User
                        </span>
                        ! Capek sama pembukuan ribet? Pindah ke NusaKasir,
                        aplikasi kasir{" "}
                        <span className="rounded bg-red-100 px-1.5 py-0.5 font-medium text-red-900 underline decoration-red-500 decoration-wavy">
                          termurah
                        </span>{" "}
                        yang{" "}
                        <span className="rounded bg-red-100 px-1.5 py-0.5 font-medium text-red-900 underline decoration-red-500 decoration-wavy">
                          dijamin 100%
                        </span>{" "}
                        bikin bisnis langsung ramai.&rdquo;
                      </p>
                    ) : (
                      <p className="mt-3.5 text-[15px] leading-relaxed text-ink">
                        &ldquo;Halo{" "}
                        <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-medium text-emerald-900">
                          Rekan Mitra
                        </span>
                        ! Jam 10 malam mestinya waktu istirahat, bukan lembur
                        rekap struk. Tutup buku selesai dalam 5 menit dengan{" "}
                        <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-medium text-emerald-900">
                          Biaya Layanan Transparan
                        </span>
                        .&rdquo;
                      </p>
                    )
                  ) : heroMode === "before" ? (
                    <p className="mt-3.5 text-[15px] leading-relaxed text-ink">
                      &ldquo;Hey{" "}
                      <span className="rounded bg-red-100 px-1.5 py-0.5 font-medium text-red-900 underline decoration-red-500 decoration-wavy">
                        User
                      </span>
                      ! Tired of messy spreadsheets? Switch to NusaKasir, the{" "}
                      <span className="rounded bg-red-100 px-1.5 py-0.5 font-medium text-red-900 underline decoration-red-500 decoration-wavy">
                        cheapest
                      </span>{" "}
                      POS app{" "}
                      <span className="rounded bg-red-100 px-1.5 py-0.5 font-medium text-red-900 underline decoration-red-500 decoration-wavy">
                        100% guaranteed
                      </span>{" "}
                      to double your sales.&rdquo;
                    </p>
                  ) : (
                    <p className="mt-3.5 text-[15px] leading-relaxed text-ink">
                      &ldquo;Hey{" "}
                      <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-medium text-emerald-900">
                        Partner
                      </span>
                      ! 10 PM should be for rest, not counting paper receipts.
                      Wrap up your shift in 5 minutes with{" "}
                      <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-medium text-emerald-900">
                        Transparent Pricing
                      </span>
                      .&rdquo;
                    </p>
                  )}
                </div>

                {/* Bottom Status Strip inside Hero Preview */}
                <div className="grid grid-cols-3 gap-2.5 text-xs">
                  <div className="rounded-xl border border-hairline bg-white p-3">
                    <div className="text-[11px] text-muted">
                      {isId ? "Skor Brand DNA" : "Brand DNA score"}
                    </div>
                    <div
                      className={`mt-1 text-base font-semibold ${
                        heroMode === "before"
                          ? "text-red-700"
                          : "text-ink"
                      }`}
                    >
                      {heroMode === "before" ? "42 / 100" : "96 / 100"}
                    </div>
                  </div>
                  <div className="rounded-xl border border-hairline bg-white p-3">
                    <div className="text-[11px] text-muted">
                      {isId ? "Glosarium" : "Glossary"}
                    </div>
                    <div
                      className={`mt-1 text-base font-semibold ${
                        heroMode === "before"
                          ? "text-red-700"
                          : "text-emerald-700"
                      }`}
                    >
                      {heroMode === "before"
                        ? isId
                          ? "1 tidak cocok"
                          : "1 mismatch"
                        : isId
                        ? "Sesuai"
                        : "Matched"}
                    </div>
                  </div>
                  <div className="rounded-xl border border-hairline bg-white p-3">
                    <div className="text-[11px] text-muted">
                      {isId ? "Kata terlarang" : "Forbidden words"}
                    </div>
                    <div
                      className={`mt-1 text-base font-semibold ${
                        heroMode === "before"
                          ? "text-red-700"
                          : "text-emerald-700"
                      }`}
                    >
                      {heroMode === "before"
                        ? isId
                          ? "2 ditemukan"
                          : "2 flagged"
                        : isId
                        ? "0 ditemukan"
                        : "0 found"}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Clear Human-Language Value Strip */}
        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="flex flex-col justify-between rounded-2xl border border-hairline bg-white p-6">
              <div className="text-xs font-medium text-muted">
                {isId ? "Kalibrasi suara" : "Voice calibration"}
              </div>
              <div className="mt-4">
                <div className="text-2xl font-semibold tracking-tight text-ink">
                  {isId ? "Preview langsung" : "Live copy preview"}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {isId
                    ? "Geser 4 slider nada suara dan langsung baca bagaimana karakter brand Anda terdengar, tanpa menunggu loading."
                    : "Drag any of the 4 tone sliders and read how your brand sounds right away, with zero waiting."}
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl bg-[#1B2326] p-6 text-white">
              <div className="text-xs font-medium text-slate-300">
                {isId ? "Penjaga konsistensi" : "Automated guardrails"}
              </div>
              <div className="mt-4">
                <div className="text-2xl font-semibold tracking-tight text-white">
                  {isId ? "Tanpa kata terlarang" : "Zero off-brand claims"}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {isId
                    ? "Setiap klaim berlebihan, nama kompetitor, dan istilah lama ditandai otomatis dan dapat diperbaiki dalam satu klik."
                    : "Every banned phrase, competitor name, and avoided term is flagged inline and fixed in one click."}
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-rail-border bg-rail-soft/70 p-6">
              <div className="text-xs font-semibold text-rail-ink">
                {isId ? "Dukungan bahasa" : "Bilingual output"}
              </div>
              <div className="mt-4">
                <div className="text-2xl font-semibold tracking-tight text-rail-ink">
                  {isId ? "Indonesia & Inggris" : "English & Indonesian"}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-rail-ink/85">
                  {isId
                    ? "Pisahkan aturan glosarium, audit draf, dan buat konten alami dalam kedua bahasa dari satu workspace."
                    : "Keep separate glossaries, audit drafts, and generate natural copy in both languages from one workspace."}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Asymmetric Editorial Bento Features */}
        <section
          id="features"
          className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8"
        >
          <div className="max-w-2xl">
            <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-4xl">
              {t.landing.workflowHeading}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-muted sm:text-base">
              {t.landing.workflowSub}
            </p>
          </div>

          <div className="mt-10 grid gap-5 lg:grid-cols-12">
            {/* Large Bento Card 1: Brand DNA (7 cols) */}
            <div className="flex flex-col justify-between rounded-3xl border border-hairline bg-white p-6 sm:p-8 lg:col-span-7">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-rail-soft text-rail">
                    <Dna className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-subtle px-3 py-1 text-xs font-medium text-muted">
                    <Lock className="h-3 w-3" aria-hidden="true" />
                    {isId ? "Arketipe terkunci" : "Locked archetype"}
                  </span>
                </div>
                <h3 className="mt-5 text-xl font-semibold text-ink">
                  {t.nav.brandDna}
                </h3>
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted">
                  {t.overview.dnaDesc}
                </p>
              </div>

              {/* Localized Tactile Mini Sliders Visual */}
              <div className="mt-6 space-y-3 rounded-2xl border border-hairline bg-canvas p-4">
                {sliderPreviewItems.map((bar) => (
                  <div key={bar.left} className="space-y-1">
                    <div className="flex justify-between text-xs font-medium text-muted">
                      <span>{bar.left}</span>
                      <span>{bar.right}</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-segment">
                      <div
                        className="h-full rounded-full bg-rail"
                        style={{ width: bar.pct }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bento Card 2: Glossary & Guardrails (5 cols) */}
            <div className="flex flex-col justify-between rounded-3xl border border-hairline bg-white p-6 sm:p-8 lg:col-span-5">
              <div>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-rail-soft text-rail">
                  <BookOpenCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-xl font-semibold text-ink">
                  {t.nav.glossary}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {t.overview.glossaryDesc}
                </p>
              </div>

              <div className="mt-6 space-y-2.5">
                {glossaryPreviewPairs.map((pair) => (
                  <div
                    key={pair.prefer}
                    className="flex items-center justify-between rounded-xl border border-hairline bg-canvas px-3.5 py-2.5 text-xs"
                  >
                    <span className="font-semibold text-emerald-800">
                      {pair.prefer}
                    </span>
                    <span className="text-red-700 line-through">
                      {pair.avoid}
                    </span>
                  </div>
                ))}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {blockedPreviewWords.map((word) => (
                    <span
                      key={word}
                      className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-800"
                    >
                      {word}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Bento Card 3: Brand Alignment Checker (5 cols) */}
            <div className="flex flex-col justify-between rounded-3xl border border-hairline bg-white p-6 sm:p-8 lg:col-span-5">
              <div>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-rail-soft text-rail">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-xl font-semibold text-ink">
                  {t.nav.checker}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {t.overview.checkerDesc}
                </p>
              </div>

              <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-emerald-900">
                    {isId ? "Skor kesesuaian brand" : "Brand alignment score"}
                  </span>
                  <span className="text-lg font-bold text-emerald-900">
                    94 / 100
                  </span>
                </div>
                <div className="mt-2.5 flex items-center gap-2 text-xs text-emerald-800">
                  <Wand2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {isId
                      ? "Revisi On-Brand otomatis siap disalin."
                      : "Automatic On-Brand rewrite ready to copy."}
                  </span>
                </div>
              </div>
            </div>

            {/* Large Bento Card 4: Content Studio & Copy Calendar (7 cols) */}
            <div className="flex flex-col justify-between rounded-3xl border border-hairline bg-white p-6 sm:p-8 lg:col-span-7">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-rail-soft text-rail">
                    <CalendarDays className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-subtle px-3 py-1 text-xs font-medium text-muted">
                    <Globe className="h-3.5 w-3.5 text-rail" aria-hidden="true" />
                    {isId ? "Indonesia & Inggris" : "English & Indonesian"}
                  </span>
                </div>
                <h3 className="mt-5 text-xl font-semibold text-ink">
                  {t.nav.studio} & {t.nav.calendar}
                </h3>
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted">
                  {t.overview.studioDesc}
                </p>
              </div>

              <div className="mt-6 grid grid-cols-3 gap-2.5 rounded-2xl border border-hairline bg-canvas p-4 text-xs">
                {calendarPreviewSlots.map((slot) => (
                  <div
                    key={slot.day}
                    className="rounded-xl border border-hairline bg-white p-3"
                  >
                    <div className="text-[11px] text-muted">{slot.day}</div>
                    <div className="mt-1.5 flex items-center gap-1.5 font-semibold text-ink">
                      <span
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${slot.dot}`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{slot.title}</span>
                    </div>
                    <div className="mt-1 text-[11px] text-muted">{slot.tag}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 4. Deep Slate Contrast Band: Interactive 4-Step Walkthrough */}
        <section
          id="workflow"
          className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8"
        >
          <div className="rounded-3xl bg-[#1B2326] p-6 text-white sm:p-10 lg:p-12">
            <div className="grid gap-10 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-5">
                <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  {isId
                    ? "Empat langkah menuju copy yang konsisten"
                    : "Four steps to consistent copy"}
                </h2>

                <div className="divide-y divide-slate-700/70 border-y border-slate-700/70">
                  {walkthroughSteps.map((step, idx) => {
                    const isActive = activeStep === idx;
                    return (
                      <button
                        key={step.num}
                        type="button"
                        onClick={() => setActiveStep(idx)}
                        aria-pressed={isActive}
                        className={`flex w-full items-start justify-between gap-4 py-4 text-left transition ${
                          isActive
                            ? "text-white"
                            : "text-slate-300 hover:text-white"
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`text-xs font-semibold ${
                                isActive ? "text-teal-300" : "text-slate-400"
                              }`}
                            >
                              {step.num}
                            </span>
                            <span className="text-sm font-semibold">
                              {step.title}
                            </span>
                          </div>
                          {isActive && (
                            <p className="pl-7 text-xs leading-relaxed text-slate-300">
                              {step.desc}
                            </p>
                          )}
                        </div>
                        <span className="shrink-0 text-xs text-slate-400">
                          {step.duration}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Interactive Step Preview Panel */}
              <div className="flex flex-col justify-between rounded-2xl border border-slate-700/80 bg-[#232D31] p-6 sm:p-8 lg:col-span-7">
                <div>
                  <div className="flex items-center justify-between border-b border-slate-700/80 pb-4">
                    <span className="text-sm font-semibold text-white">
                      {currentStep.previewTitle}
                    </span>
                    <span className="rounded-full bg-teal-400/15 px-3 py-1 text-xs font-semibold text-teal-200">
                      {currentStep.previewBadge}
                    </span>
                  </div>

                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    {currentStep.metrics.map((m) => (
                      <div
                        key={m.label}
                        className="rounded-xl border border-slate-700/70 bg-[#1B2326]/70 p-3.5"
                      >
                        <div className="text-xs text-slate-300">{m.label}</div>
                        <div className="mt-1 text-sm font-semibold text-white">
                          {m.value}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 rounded-xl border border-slate-700/70 bg-[#1B2326]/90 p-4">
                    <div className="text-xs font-medium text-slate-400">
                      {isId ? "Contoh hasil" : "Example output"}
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-100">
                      &ldquo;{currentStep.sample}&rdquo;
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex justify-end">
                  <button
                    type="button"
                    onClick={handleTryAsGuest}
                    className="inline-flex h-10 items-center rounded-xl bg-white px-4 text-xs font-semibold text-ink transition hover:bg-slate-100"
                  >
                    {t.landing.tryGuest}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Pricing Section */}
        <section
          id="pricing"
          className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8"
        >
          <div className="text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-4xl">
              {t.landing.pricingHeading}
            </h2>
            <p className="mt-2 text-sm text-muted sm:text-base">
              {t.landing.pricingSub}
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {/* Free Card */}
            <div className="flex flex-col justify-between rounded-3xl border border-hairline bg-white p-7 sm:p-8">
              <div>
                <div className="text-sm font-semibold text-ink">
                  {t.landing.freeTitle}
                </div>
                <div className="mt-2 text-4xl font-semibold tracking-tight text-ink">
                  {t.landing.freePrice}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {t.landing.freeDesc}
                </p>
                <ul className="mt-6 space-y-3 border-t border-hairline pt-6 text-sm text-ink">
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
                className="mt-8 inline-flex h-11 w-full items-center justify-center rounded-xl border border-control bg-canvas px-4 text-sm font-semibold text-ink transition hover:bg-subtle"
              >
                {t.landing.freeCta}
              </button>
            </div>

            {/* Pro Card */}
            <div className="flex flex-col justify-between rounded-3xl bg-[#1B2326] p-7 text-white shadow-lg sm:p-8">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-teal-300">
                    {t.landing.proTitle}
                  </span>
                  <span className="rounded-full bg-teal-400/20 px-3 py-0.5 text-xs font-semibold text-teal-200">
                    {isId ? "Paling populer" : "Most popular"}
                  </span>
                </div>
                <div className="mt-2 text-4xl font-semibold tracking-tight text-white">
                  {t.landing.proPrice}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {t.landing.proDesc}
                </p>
                <ul className="mt-6 space-y-3 border-t border-slate-700/80 pt-6 text-sm text-slate-100">
                  {proFeatures.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-teal-300"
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
                className="mt-8 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-ink transition hover:bg-slate-100"
              >
                <PenLine className="h-4 w-4" aria-hidden="true" />
                {t.landing.proCta}
              </button>
            </div>
          </div>
        </section>

        {/* 6. Common Questions Accordion */}
        <section
          id="faq"
          className="mx-auto max-w-4xl px-4 pb-16 pt-6 sm:px-6 lg:px-8"
        >
          <div className="text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              {isId ? "Pertanyaan umum" : "Common questions"}
            </h2>
          </div>

          <div className="mt-8 divide-y divide-hairline rounded-2xl border border-hairline bg-white">
            {faqs.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left transition hover:bg-subtle/50"
                  >
                    <span className="text-sm font-semibold text-ink">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-muted transition-transform ${
                        isOpen ? "rotate-180 text-ink" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm leading-relaxed text-muted">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* 7. Editorial Deep-Slate Footer */}
      <footer className="bg-[#1B2326] text-white">
        <div className="mx-auto max-w-6xl px-4 pt-16 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 border-b border-slate-700/80 pb-12 md:flex-row md:items-center">
            <div className="max-w-xl">
              <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                {isId
                  ? "Siap menjaga suara brand tetap konsisten?"
                  : "Ready to keep every channel unmistakably on-brand?"}
              </h2>
              <p className="mt-2 text-sm text-slate-300">
                {t.landing.heroFootnote}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleTryAsGuest}
                className="inline-flex h-11 items-center rounded-xl bg-white px-5 text-sm font-semibold text-ink transition hover:bg-slate-100"
              >
                {t.landing.tryGuest}
              </button>
              <Link
                href="/login"
                className="inline-flex h-11 items-center rounded-xl border border-slate-600 px-5 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                {t.landing.signIn}
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-6 py-8 text-xs text-slate-300 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5">
              <BrandMark className="h-6 w-6" />
              <span className="font-semibold text-white">BrandRail</span>
              <span className="text-slate-400">{t.landing.footerNote}</span>
            </div>
            <div className="flex flex-wrap items-center gap-6">
              <a href="#features" className="hover:text-white">
                {t.landing.navFeatures}
              </a>
              <a href="#workflow" className="hover:text-white">
                {t.landing.navWorkflow}
              </a>
              <a href="#pricing" className="hover:text-white">
                {t.landing.navPricing}
              </a>
              <Link href="/login" className="hover:text-white">
                {t.landing.signIn}
              </Link>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="select-none overflow-hidden pb-6 pt-2 text-center text-[64px] font-bold leading-none tracking-tighter text-white/[0.08] sm:text-[116px] lg:text-[156px]"
          >
            BrandRail
          </div>
        </div>
      </footer>
    </div>
  );
}
