"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookOpenCheck,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  Dna,
  FileText,
  Film,
  Layers,
  Loader2,
  MessageSquareText,
  PenLine,
  ShieldAlert,
  ShieldCheck,
  Wand2,
} from "lucide-react";
import { BrandMark } from "@/components/layout/brand-mark";
import { useBrandRail } from "@/context/brandrail-context";

type HeroDemoMode = "before" | "after";
type ShowcaseTab = "video" | "carousel" | "caption" | "calendar";

export default function LandingPage() {
  const router = useRouter();
  const { uiLanguage, setUiLanguage, t, authSession, validateSession } =
    useBrandRail();

  const [heroMode, setHeroMode] = useState<HeroDemoMode>("after");
  const [activeStep, setActiveStep] = useState<number>(0);
  const [showcaseTab, setShowcaseTab] = useState<ShowcaseTab>("video");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [checkingAuth, setCheckingAuth] = useState(false);

  const isId = uiLanguage === "id";
  const primaryCtaLabel = authSession ? t.landing.openWorkspace : t.landing.signIn;

  const handleEnterWorkspace = async () => {
    if (checkingAuth) return;
    setCheckingAuth(true);
    try {
      const isValid = await validateSession();
      router.push(isValid ? "/overview" : "/login");
    } finally {
      setCheckingAuth(false);
    }
  };

  const sliderPreviewItems = isId
    ? [
        { left: "Formal", right: "Kasual", pct: "72%" },
        { left: "Serius", right: "Humoris", pct: "58%" },
        { left: "Objektif", right: "Antusias", pct: "66%" },
        { left: "Santun", right: "Blak-blakan", pct: "34%" },
      ]
    : [
        { left: "Formal", right: "Casual", pct: "72%" },
        { left: "Serious", right: "Funny", pct: "58%" },
        { left: "Matter-of-fact", right: "Enthusiastic", pct: "66%" },
        { left: "Respectful", right: "Irreverent", pct: "34%" },
      ];

  const glossaryPreviewPairs = isId
    ? [
        { prefer: "Klien", avoid: "User", note: "Lebih hangat dan profesional" },
        {
          prefer: "Biaya Transparan",
          avoid: "Gratis Selamanya",
          note: "Hindari ekspektasi keliru",
        },
        {
          prefer: "Tim Pendamping",
          avoid: "CS",
          note: "Terasa proaktif membantu",
        },
      ]
    : [
        { prefer: "Partner", avoid: "User", note: "Warm and collaborative" },
        {
          prefer: "Transparent Pricing",
          avoid: "Free Forever",
          note: "Avoids misleading claims",
        },
        {
          prefer: "Care Team",
          avoid: "Support Agent",
          note: "Sounds human and proactive",
        },
      ];

  const blockedPreviewWords = isId
    ? ["dijamin 100%", "termurah", "nomor 1", "auto cuan"]
    : ["100% guaranteed", "cheapest", "#1 rated", "instant profit"];

  const walkthroughSteps = isId
    ? [
        {
          num: "01",
          title: "Kalibrasi Brand DNA",
          duration: "2 menit",
          desc: "Pilih kepribadian brand, atur 4 slider nada suara NN/g, lengkapi persona audiens, dan lihat contoh copy berubah secara langsung.",
          previewTitle: "Kalibrasi nada suara",
          previewBadge: "Buat arketipemu sendiri",
          metrics: [
            { label: "Formal ke Kasual", value: "4 / 5" },
            { label: "Serius ke Humoris", value: "3 / 5" },
            { label: "Objektif ke Antusias", value: "3 / 5" },
            { label: "Santun ke Blak-blakan", value: "2 / 5" },
          ],
          sample:
            "Cara lebih rapi mendapatkan hasil maksimal bersama brand Anda, tanpa proses berbelit sejak hari pertama.",
        },
        {
          num: "02",
          title: "Susun glosarium dan daftar blokir",
          duration: "3 menit",
          desc: "Simpan istilah resmi, pesan kunci produk, serta daftar kata terlarang dalam Bahasa Indonesia maupun Inggris.",
          previewTitle: "Glosarium dan guardrail",
          previewBadge: "Aktif otomatis",
          metrics: [
            { label: "Istilah pilihan", value: "Klien" },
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
          desc: "Tempel caption, headline iklan, atau email apa pun untuk memeriksa skor kesesuaian Brand DNA sekaligus mendapatkan revisi.",
          previewTitle: "Audit kesesuaian brand",
          previewBadge: "Skor 94 / 100",
          metrics: [
            { label: "Pemindai guardrail", value: "0 pelanggaran" },
            { label: "Nada suara", value: "Selaras" },
            { label: "Kejelasan pesan", value: "Tinggi" },
            { label: "Revisi siap pakai", value: "Salin 1 klik" },
          ],
          sample:
            "Audit otomatis memeriksa kesesuaian kepribadian brand, 4 dimensi suara, dan aturan glosarium sekaligus.",
        },
        {
          num: "04",
          title: "Buat dan jadwalkan di Kalender copy",
          duration: "1 menit",
          desc: "Hasilkan skrip video per detik, carousel, single post, atau caption yang patuh guardrail, lalu simpan ke Kalender copy.",
          previewTitle: "Studio dan kalender copy",
          previewBadge: "Terjadwal",
          metrics: [
            { label: "Format", value: "Video, Carousel, Post, Caption" },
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
          desc: "Choose your brand personality, tune 4 NN/g voice sliders, build your user persona, and read live copy previews right away.",
          previewTitle: "Voice tone calibration",
          previewBadge: "Build your own archetype",
          metrics: [
            { label: "Formal to Casual", value: "4 / 5" },
            { label: "Serious to Funny", value: "3 / 5" },
            { label: "Matter-of-fact to Enthusiastic", value: "3 / 5" },
            { label: "Respectful to Irreverent", value: "2 / 5" },
          ],
          sample:
            "Meet a smoother way to get everyday results with your brand, delivering practical value from day one.",
        },
        {
          num: "02",
          title: "Set glossary and forbidden rules",
          duration: "3 mins",
          desc: "Define preferred terminology, reusable selling points, and strictly blocked claims in Indonesian and English.",
          previewTitle: "Glossary and guardrails",
          previewBadge: "Auto-enforced",
          metrics: [
            { label: "Preferred term", value: "Partner" },
            { label: "Avoided term", value: "User" },
            { label: "Blocked claims", value: "100% guaranteed, cheapest" },
            { label: "Copy output", value: "Indonesian & English" },
          ],
          sample:
            "Every forbidden phrase and off-brand term is caught automatically before your copy goes live.",
        },
        {
          num: "03",
          title: "Audit any draft in Copy checker",
          duration: "30 secs",
          desc: "Paste any caption, ad headline, or email to score its alignment against your Brand DNA and get an on-brand rewrite.",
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
          desc: "Generate timecoded video scripts, carousels, single posts, or captions with guardrail checks, then save straight to your calendar.",
          previewTitle: "Studio and copy calendar",
          previewBadge: "Scheduled",
          metrics: [
            { label: "Formats", value: "Video, Carousel, Post, Caption" },
            { label: "Channels", value: "IG, TikTok, LinkedIn" },
            { label: "Workflow", value: "Draft, Scheduled, Published" },
            { label: "Guardrails", value: "1-click Auto-fix" },
          ],
          sample:
            "Every approved piece of copy stays organized by date, channel, and publish status in one clear calendar.",
        },
      ];

  const showcaseTabs: Array<{
    id: ShowcaseTab;
    label: string;
    icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  }> = [
    {
      id: "video",
      label: isId ? "Skrip video" : "Video script",
      icon: Film,
    },
    {
      id: "carousel",
      label: "Carousel",
      icon: Layers,
    },
    {
      id: "caption",
      label: "Caption",
      icon: MessageSquareText,
    },
    {
      id: "calendar",
      label: isId ? "Kalender copy" : "Copy calendar",
      icon: CalendarDays,
    },
  ];

  const faqs = isId
    ? [
        {
          q: "Apakah saya harus mendaftar akun untuk mencoba BrandRail?",
          a: "Tidak perlu. Dari halaman masuk, pilih 'Coba sebagai tamu' untuk langsung mencoba menyusun Brand DNA dan membuat hingga 2 draf di Studio konten. Masuk dengan Google gratis kapan saja untuk membuka semua modul.",
        },
        {
          q: "Apa saja yang didapat dengan masuk menggunakan Google (Gratis)?",
          a: "Akun Google gratis membuka seluruh halaman: 1 profil brand, 1 pilar suara, 3 terminologi, 1 pesan kunci, 3 kata terlarang, 5 generasi Studio konten per bulan, serta Cek kesesuaian dan Kalender copy tanpa batas.",
        },
        {
          q: "Apakah BrandRail mendukung Bahasa Indonesia dan Bahasa Inggris?",
          a: "Ya. Baik bahasa antarmuka (pilihan ID | EN di pojok kanan atas) maupun bahasa output copy brand dapat diatur ke Bahasa Indonesia, Bahasa Inggris, atau keduanya sekaligus.",
        },
        {
          q: "Bagaimana cara kerja Guardrail Scanner?",
          a: "Setiap kali Anda menempel draf di Copy Checker atau menghasilkan konten di Studio Konten, BrandRail memeriksa teks terhadap seluruh istilah yang dihindari dan daftar kata terlarang, menyorot pelanggaran, lalu menyediakan tombol perbaikan 1 klik.",
        },
      ]
    : [
        {
          q: "Do I need an account to try BrandRail?",
          a: "No. On the login screen, choose 'Try as guest' to set up your Brand DNA and generate up to 2 drafts in Content studio. Sign in with Google for free anytime to unlock every module.",
        },
        {
          q: "What is included when I sign in with Google for free?",
          a: "A free Google account unlocks all pages: 1 brand profile, 1 voice pillar, 3 terminology pairs, 1 key message, 3 forbidden words, 5 Content studio generations per month, plus unlimited Copy checker and Copy calendar.",
        },
        {
          q: "Does BrandRail support both Indonesian and English brands?",
          a: "Yes. Both the workspace interface (top-right ID | EN toggle) and your brand's copy output language can be set to Indonesian, English, or English & Indonesian side by side.",
        },
        {
          q: "How does the Guardrail Scanner work?",
          a: "Whenever you paste copy in Copy Checker or generate drafts in Content Studio, BrandRail checks your text against avoided terms and forbidden words, highlights every mismatch inline, and offers 1-click Auto-fix.",
        },
      ];

  const freeFeatures = isId
    ? [
        "1 profil brand & 1 pilar suara",
        "3 terminologi, 1 pesan kunci, 3 kata terlarang",
        "5 generasi Studio konten gratis per bulan",
        "Cek kesesuaian & Kalender copy gratis tanpa batas",
        "Mode tamu tersedia (Brand DNA + 2 coba Studio konten)",
      ]
    : [
        "1 brand profile & 1 voice pillar",
        "3 terminology pairs, 1 key message, 3 forbidden words",
        "5 free Content studio generations per month",
        "Unlimited Copy checker & Copy calendar",
        "Guest preview available (Brand DNA + 2 Studio tries)",
      ];

  const proFeatures = isId
    ? [
        "Profil brand & pilar suara tanpa batas untuk banyak klien",
        "Aturan glosarium, pesan kunci & daftar blokir tanpa batas",
        "Generasi Studio Konten & audit Brand DNA tanpa batas",
        "Output bilingual Bahasa Indonesia & Inggris",
        "Kalender Copy multi-kanal",
      ]
    : [
        "Unlimited brand profiles & voice pillars for clients",
        "Unlimited glossary terms, key messages & blocked words",
        "Unlimited Content Studio drafts & Brand DNA audits",
        "Bilingual Indonesian & English copy output",
        "Multi-channel Copy Calendar workspace",
      ];

  const currentStep = walkthroughSteps[activeStep] ?? walkthroughSteps[0];

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Sticky Crisp White Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <BrandMark className="h-7 w-7" />
            <span className="text-[16px] font-semibold tracking-tight text-slate-900">
              BrandRail
            </span>
          </Link>

          <nav
            aria-label="Landing navigation"
            className="hidden items-center gap-7 text-[13.5px] font-medium text-slate-600 md:flex"
          >
            <a href="#features" className="transition hover:text-slate-950">
              {t.landing.navFeatures}
            </a>
            <a href="#workflow" className="transition hover:text-slate-950">
              {t.landing.navWorkflow}
            </a>
            <a href="#studio-formats" className="transition hover:text-slate-950">
              {isId ? "Format konten" : "Formats"}
            </a>
            <a href="#pricing" className="transition hover:text-slate-950">
              {t.landing.navPricing}
            </a>
            <a href="#faq" className="transition hover:text-slate-950">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <div
              role="group"
              aria-label="Interface language"
              className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5"
            >
              <button
                type="button"
                onClick={() => setUiLanguage("id")}
                aria-pressed={uiLanguage === "id"}
                className={`h-full rounded-md px-2.5 text-xs font-semibold transition ${
                  uiLanguage === "id"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => setUiLanguage("en")}
                aria-pressed={uiLanguage === "en"}
                className={`h-full rounded-md px-2.5 text-xs font-semibold transition ${
                  uiLanguage === "en"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              disabled={checkingAuth}
              onClick={() => void handleEnterWorkspace()}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-rail px-4 text-[13px] font-semibold text-white transition hover:bg-rail-hover disabled:opacity-60"
            >
              {checkingAuth && (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              )}
              {primaryCtaLabel}
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* 1. Full-Bleed Pure-White Hero with Luminous Gradient Halo & Floating Product Window */}
        <section className="relative overflow-hidden bg-white pb-20 pt-14 sm:pt-20">
          {/* Subtle top luminous teal-sky gradient mist (not a boxed card) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-[radial-gradient(ellipse_75%_55%_at_50%_-10%,rgba(13,148,136,0.14),rgba(14,165,233,0.06)_45%,rgba(255,255,255,0)_75%)]"
          />

          <div className="relative mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-200/80 bg-teal-50/70 px-3.5 py-1 text-xs font-medium text-teal-900">
              <span
                className="h-1.5 w-1.5 rounded-full bg-teal-600"
                aria-hidden="true"
              />
              {t.landing.heroTag}
            </div>

            <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-semibold leading-[1.1] tracking-tight text-slate-950 sm:text-5xl lg:text-[56px]">
              {t.landing.heroTitle}
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-[15.5px] leading-relaxed text-slate-600 sm:text-[17px]">
              {t.landing.heroSubtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                disabled={checkingAuth}
                onClick={() => void handleEnterWorkspace()}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-gradient-to-r from-[#0F5A5E] to-[#0E7490] px-7 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(15,90,94,0.24)] transition hover:brightness-110 disabled:opacity-60"
              >
                {checkingAuth ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : null}
                {primaryCtaLabel}
                {!checkingAuth && (
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
              <a
                href="#features"
                className="inline-flex h-12 items-center rounded-full border border-slate-200 bg-white px-6 text-sm font-semibold text-slate-800 transition hover:border-slate-300 hover:bg-slate-50"
              >
                {isId ? "Lihat fitur" : "See features"}
              </a>
            </div>

            <p className="mt-4 text-xs text-slate-500">
              {t.landing.heroFootnote}
            </p>

            {/* Floating Product Stage with Subtle Gradient Backdrop */}
            <div className="relative mx-auto mt-14 max-w-4xl">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-8 -inset-y-6 rounded-[40px] bg-gradient-to-br from-teal-100/70 via-sky-50/70 to-emerald-50/50 blur-2xl"
              />

              <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white text-left shadow-[0_24px_60px_rgba(15,23,42,0.08)]">
                {/* Product Window Top Chrome */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/80 px-5 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <span className="flex items-center gap-1.5" aria-hidden="true">
                      <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                      <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                      <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                    </span>
                    <span className="ml-2 text-xs font-medium text-slate-500">
                      BrandRail / {isId ? "Pemindai guardrail" : "Guardrail scanner"}
                    </span>
                  </div>

                  {/* Interactive Off-Brand / On-Brand Toggle */}
                  <div
                    role="group"
                    aria-label="Preview guardrail transformation"
                    className="inline-flex rounded-full border border-slate-200 bg-white p-0.5 text-xs shadow-sm"
                  >
                    <button
                      type="button"
                      onClick={() => setHeroMode("before")}
                      aria-pressed={heroMode === "before"}
                      className={`rounded-full px-3.5 py-1 font-medium transition ${
                        heroMode === "before"
                          ? "bg-red-50 text-red-800"
                          : "text-slate-500 hover:text-slate-900"
                      }`}
                    >
                      {isId ? "Sebelum" : "Off-Brand"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeroMode("after")}
                      aria-pressed={heroMode === "after"}
                      className={`rounded-full px-3.5 py-1 font-medium transition ${
                        heroMode === "after"
                          ? "bg-rail text-white"
                          : "text-slate-500 hover:text-slate-900"
                      }`}
                    >
                      {isId ? "Sesudah" : "On-Brand"}
                    </button>
                  </div>
                </div>

                {/* Split Interactive Preview inside Floating Window */}
                <div className="grid divide-y divide-slate-100 md:grid-cols-12 md:divide-x md:divide-y-0">
                  <div className="p-6 sm:p-7 md:col-span-8">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-500">
                        {isId ? "Draf copy kampanye" : "Campaign draft copy"}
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
                        <p className="mt-4 text-[16px] leading-relaxed text-slate-900">
                          &ldquo;Halo{" "}
                          <span className="rounded bg-red-100 px-1.5 py-0.5 font-medium text-red-900 underline decoration-red-500 decoration-wavy">
                            User
                          </span>
                          ! Capek kerja manual terus? Pindah ke layanan kami
                          yang{" "}
                          <span className="rounded bg-red-100 px-1.5 py-0.5 font-medium text-red-900 underline decoration-red-500 decoration-wavy">
                            termurah
                          </span>{" "}
                          dan{" "}
                          <span className="rounded bg-red-100 px-1.5 py-0.5 font-medium text-red-900 underline decoration-red-500 decoration-wavy">
                            dijamin 100%
                          </span>{" "}
                          bikin omzet naik dua kali lipat.&rdquo;
                        </p>
                      ) : (
                        <p className="mt-4 text-[16px] leading-relaxed text-slate-900">
                          &ldquo;Halo{" "}
                          <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-medium text-emerald-900">
                            Klien
                          </span>
                          ! Jam pulang mestinya jadi waktu istirahat, bukan
                          lembur rekap manual. Selesaikan laporan harian lebih
                          rapi dengan{" "}
                          <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-medium text-emerald-900">
                            Biaya Transparan
                          </span>
                          .&rdquo;
                        </p>
                      )
                    ) : heroMode === "before" ? (
                      <p className="mt-4 text-[16px] leading-relaxed text-slate-900">
                        &ldquo;Hey{" "}
                        <span className="rounded bg-red-100 px-1.5 py-0.5 font-medium text-red-900 underline decoration-red-500 decoration-wavy">
                          User
                        </span>
                        ! Tired of manual work? Switch to the{" "}
                        <span className="rounded bg-red-100 px-1.5 py-0.5 font-medium text-red-900 underline decoration-red-500 decoration-wavy">
                          cheapest
                        </span>{" "}
                        platform{" "}
                        <span className="rounded bg-red-100 px-1.5 py-0.5 font-medium text-red-900 underline decoration-red-500 decoration-wavy">
                          100% guaranteed
                        </span>{" "}
                        to double your revenue.&rdquo;
                      </p>
                    ) : (
                      <p className="mt-4 text-[16px] leading-relaxed text-slate-900">
                        &ldquo;Hey{" "}
                        <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-medium text-emerald-900">
                          Partner
                        </span>
                        ! Evenings should be for rest, not manual clean-up.
                        Wrap up your daily workflow in minutes with{" "}
                        <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-medium text-emerald-900">
                          Transparent Pricing
                        </span>
                        .&rdquo;
                      </p>
                    )}
                  </div>

                  {/* Live Score Sidebar inside Window */}
                  <div className="flex flex-col justify-between gap-3 bg-slate-50/60 p-6 md:col-span-4">
                    <div>
                      <div className="text-xs font-medium text-slate-500">
                        {isId ? "Skor Brand DNA" : "Brand DNA score"}
                      </div>
                      <div
                        className={`mt-1 text-3xl font-semibold tracking-tight ${
                          heroMode === "before"
                            ? "text-red-700"
                            : "text-teal-800"
                        }`}
                      >
                        {heroMode === "before" ? "42 / 100" : "96 / 100"}
                      </div>
                    </div>

                    <div className="space-y-2 border-t border-slate-200/80 pt-3 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">
                          {isId ? "Glosarium" : "Glossary"}
                        </span>
                        <span
                          className={`font-semibold ${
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
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">
                          {isId ? "Kata terlarang" : "Forbidden words"}
                        </span>
                        <span
                          className={`font-semibold ${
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
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Subtle Capability Strip (Clean Divider Bar, No Heavy Cards) */}
        <section className="border-y border-slate-100 bg-slate-50/60">
          <div className="mx-auto grid max-w-6xl divide-y divide-slate-200/70 px-4 sm:px-6 md:grid-cols-3 md:divide-x md:divide-y-0 lg:px-8">
            <div className="py-7 md:pr-8">
              <div className="text-xs font-semibold text-teal-800">
                {isId ? "Kalibrasi suara" : "Voice calibration"}
              </div>
              <div className="mt-1.5 text-base font-semibold text-slate-900">
                {isId ? "Preview copy instan" : "Live copy preview"}
              </div>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                {isId
                  ? "Geser 4 slider nada suara dan langsung baca perubahan contoh copy tanpa menunggu."
                  : "Move any of the 4 tone sliders and read how your brand sounds immediately."}
              </p>
            </div>
            <div className="py-7 md:px-8">
              <div className="text-xs font-semibold text-teal-800">
                {isId ? "Penjaga konsistensi" : "Automated guardrails"}
              </div>
              <div className="mt-1.5 text-base font-semibold text-slate-900">
                {isId ? "Tanpa klaim terlarang" : "Zero off-brand claims"}
              </div>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                {isId
                  ? "Setiap kata terlarang dan istilah lama ditandai otomatis dengan perbaikan satu klik."
                  : "Every banned phrase and avoided term is flagged inline with one-click fixes."}
              </p>
            </div>
            <div className="py-7 md:pl-8">
              <div className="text-xs font-semibold text-teal-800">
                {isId ? "Dukungan bahasa" : "Bilingual output"}
              </div>
              <div className="mt-1.5 text-base font-semibold text-slate-900">
                {isId ? "Indonesia & Inggris" : "Indonesian & English"}
              </div>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                {isId
                  ? "Kelola aturan glosarium, audit draf, dan buat konten dalam kedua bahasa secara terpisah."
                  : "Keep separate glossaries, audit drafts, and write natural copy in both languages."}
              </p>
            </div>
          </div>
        </section>

        {/* 3. Alternating Zig-Zag Feature Spotlights Directly on Pure White (No Rounded-Square Card Grid) */}
        <section
          id="features"
          className="mx-auto max-w-6xl space-y-24 px-4 py-20 sm:px-6 lg:px-8"
        >
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
              {t.landing.workflowHeading}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              {t.landing.workflowSub}
            </p>
          </div>

          {/* Spotlight 1: Brand DNA (Text Left, Soft-Gradient Visual Right) */}
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <Dna className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                {t.nav.brandDna}
              </h3>
              <p className="text-[15px] leading-relaxed text-slate-600">
                {t.overview.dnaDesc}
              </p>
              <ul className="space-y-2.5 pt-2 text-sm text-slate-700">
                <li className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-teal-600"
                    aria-hidden="true"
                  />
                  <span>
                    {isId
                      ? "5 dimensi kepribadian brand Jennifer Aaker"
                      : "Jennifer Aaker's 5 brand personality dimensions"}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-teal-600"
                    aria-hidden="true"
                  />
                  <span>
                    {isId
                      ? "4 slider nada suara Nielsen Norman Group (NN/g)"
                      : "Nielsen Norman Group's 4 tone-of-voice sliders"}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-teal-600"
                    aria-hidden="true"
                  />
                  <span>
                    {isId
                      ? "Builder persona audiens agar copy selalu tepat sasaran"
                      : "Structured user persona builder injected into every draft"}
                  </span>
                </li>
              </ul>
            </div>

            <div className="relative lg:col-span-7">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 rounded-3xl bg-gradient-to-tr from-teal-50 via-sky-50/80 to-white"
              />
              <div className="relative space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_12px_36px_rgba(15,23,42,0.06)] sm:p-7">
                {sliderPreviewItems.map((bar) => (
                  <div key={bar.left} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-medium text-slate-600">
                      <span>{bar.left}</span>
                      <span>{bar.right}</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#0F5A5E] to-[#14B8A6]"
                        style={{ width: bar.pct }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Spotlight 2: Glossary & Guardrails (Visual Left, Text Right) */}
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="relative order-2 lg:order-1 lg:col-span-7">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 rounded-3xl bg-gradient-to-br from-slate-100/80 via-teal-50/50 to-white"
              />
              <div className="relative space-y-3 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_12px_36px_rgba(15,23,42,0.06)] sm:p-7">
                <div className="space-y-2">
                  {glossaryPreviewPairs.map((pair) => (
                    <div
                      key={pair.prefer}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3 text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-800">
                          {pair.prefer}
                        </span>
                        <span className="text-slate-400">
                          {isId ? "bukan" : "instead of"}
                        </span>
                        <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-red-700 line-through">
                          {pair.avoid}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-500">
                        {pair.note}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-slate-100 pt-3">
                  <div className="mb-2 text-[11px] font-semibold text-slate-500">
                    {isId ? "Daftar kata terlarang" : "Forbidden phrases"}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {blockedPreviewWords.map((word) => (
                      <span
                        key={word}
                        className="rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-800"
                      >
                        {word}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="order-1 space-y-4 lg:order-2 lg:col-span-5">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <BookOpenCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                {t.nav.glossary}
              </h3>
              <p className="text-[15px] leading-relaxed text-slate-600">
                {t.overview.glossaryDesc}
              </p>
              <ul className="space-y-2.5 pt-2 text-sm text-slate-700">
                <li className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-teal-600"
                    aria-hidden="true"
                  />
                  <span>
                    {isId
                      ? "Pasangan istilah pilihan vs. kata yang harus dihindari"
                      : "Preferred vs. avoided terminology pairs with context"}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-teal-600"
                    aria-hidden="true"
                  />
                  <span>
                    {isId
                      ? "Pesan kunci produk siap sisipkan ke setiap draf konten"
                      : "Reusable key messages ready to inject into drafts"}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-teal-600"
                    aria-hidden="true"
                  />
                  <span>
                    {isId
                      ? "Blokir klaim bombastis dan nama kompetitor otomatis"
                      : "Automatic blocking of exaggerated claims and competitors"}
                  </span>
                </li>
              </ul>
            </div>
          </div>

          {/* Spotlight 3: Copy Alignment Checker (Text Left, Visual Right) */}
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                {t.nav.checker}
              </h3>
              <p className="text-[15px] leading-relaxed text-slate-600">
                {t.overview.checkerDesc}
              </p>
              <ul className="space-y-2.5 pt-2 text-sm text-slate-700">
                <li className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-teal-600"
                    aria-hidden="true"
                  />
                  <span>
                    {isId
                      ? "Pemindai kata terlarang dan opsi abaikan per rekomendasi"
                      : "Live guardrail scan with per-rule ignore and restore"}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-teal-600"
                    aria-hidden="true"
                  />
                  <span>
                    {isId
                      ? "Audit skor nada suara + rekomendasi revisi siap salin"
                      : "Voice alignment scoring plus one-click on-brand rewrites"}
                  </span>
                </li>
              </ul>
            </div>

            <div className="relative lg:col-span-7">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 rounded-3xl bg-gradient-to-tl from-emerald-50 via-teal-50/60 to-white"
              />
              <div className="relative space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_12px_36px_rgba(15,23,42,0.06)] sm:p-7">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <div className="text-xs font-medium text-slate-500">
                      {isId ? "Audit nada suara Brand DNA" : "Brand DNA voice audit"}
                    </div>
                    <div className="mt-0.5 text-sm font-semibold text-slate-900">
                      {isId ? "Selaras dengan karakter brand" : "Strongly aligned with Brand DNA"}
                    </div>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-3.5 py-1 text-base font-bold text-emerald-800">
                    94 / 100
                  </span>
                </div>

                <div className="rounded-xl border border-teal-200/70 bg-teal-50/40 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-teal-900">
                    <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {isId ? "Rekomendasi revisi On-Brand" : "Suggested On-Brand rewrite"}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-800">
                    {isId
                      ? "\"Mulai minggu ini lebih tenang bersama layanan kami yang praktis dan transparan sejak hari pertama.\""
                      : "\"Start your week calmly with a clear workflow and transparent pricing from day one.\""}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Full-Bleed Deep Gradient Workflow Band with Curved Wave Edges */}
        <section id="workflow" className="relative bg-white">
          {/* Top Curved Wave Transition */}
          <div aria-hidden="true" className="overflow-hidden leading-none">
            <svg
              viewBox="0 0 1440 56"
              fill="none"
              preserveAspectRatio="none"
              className="block h-10 w-full sm:h-14"
            >
              <path
                d="M0 32C360 68 1080 -8 1440 28V56H0V32Z"
                fill="#0D282C"
              />
            </svg>
          </div>

          <div className="bg-gradient-to-br from-[#0D282C] via-[#103E44] to-[#0F5A5E] py-16 text-white sm:py-20">
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
              <div className="grid gap-10 lg:grid-cols-12">
                <div className="space-y-6 lg:col-span-5">
                  <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                    {isId
                      ? "Empat langkah menuju copy yang konsisten"
                      : "Four steps to consistent copy"}
                  </h2>

                  <div className="divide-y divide-white/15 border-y border-white/15">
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
                              : "text-teal-100/75 hover:text-white"
                          }`}
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2.5">
                              <span
                                className={`font-mono text-xs font-semibold ${
                                  isActive ? "text-teal-300" : "text-teal-200/60"
                                }`}
                              >
                                {step.num}
                              </span>
                              <span className="text-sm font-semibold">
                                {step.title}
                              </span>
                            </div>
                            {isActive && (
                              <p className="pl-7 text-xs leading-relaxed text-teal-50/85">
                                {step.desc}
                              </p>
                            )}
                          </div>
                          <span className="shrink-0 text-xs text-teal-200/70">
                            {step.duration}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Interactive Step Preview Panel */}
                <div className="flex flex-col justify-between rounded-2xl border border-white/15 bg-white/[0.07] p-6 backdrop-blur-sm sm:p-8 lg:col-span-7">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-4">
                      <span className="text-sm font-semibold text-white">
                        {currentStep.previewTitle}
                      </span>
                      <span className="rounded-full bg-teal-300/20 px-3 py-1 text-xs font-semibold text-teal-100">
                        {currentStep.previewBadge}
                      </span>
                    </div>

                    <div className="mt-5 grid gap-3 sm:grid-cols-2">
                      {currentStep.metrics.map((m) => (
                        <div
                          key={m.label}
                          className="rounded-xl border border-white/10 bg-[#0B2226]/60 p-3.5"
                        >
                          <div className="text-xs text-teal-100/75">
                            {m.label}
                          </div>
                          <div className="mt-1 text-sm font-semibold text-white">
                            {m.value}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-5 rounded-xl border border-white/10 bg-[#0B2226]/80 p-4">
                      <div className="text-xs font-medium text-teal-200/75">
                        {isId ? "Contoh hasil" : "Example output"}
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-white">
                        &ldquo;{currentStep.sample}&rdquo;
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 flex justify-end">
                    <button
                      type="button"
                      disabled={checkingAuth}
                      onClick={() => void handleEnterWorkspace()}
                      className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-5 text-xs font-semibold text-slate-900 transition hover:bg-teal-50 disabled:opacity-60"
                    >
                      {primaryCtaLabel}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Curved Wave Transition back to Pure White */}
          <div aria-hidden="true" className="overflow-hidden leading-none">
            <svg
              viewBox="0 0 1440 56"
              fill="none"
              preserveAspectRatio="none"
              className="block h-10 w-full sm:h-14"
            >
              <path
                d="M0 0H1440V24C1080 62 360 -6 0 32V0Z"
                fill="#0F5A5E"
              />
            </svg>
          </div>
        </section>

        {/* 5. Horizontal Tabbed Content Studio & Calendar Showcase on Pure White */}
        <section
          id="studio-formats"
          className="mx-auto max-w-5xl px-4 py-20 sm:px-6 lg:px-8"
        >
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
              {isId
                ? "Satu studio untuk semua format konten Anda"
                : "One studio for every content format"}
            </h2>
            <p className="mt-3 text-base text-slate-600">
              {isId
                ? "Pilih format, atur durasi video atau jumlah slide, lalu jadwalkan langsung ke kalender."
                : "Pick your format, set video duration or slide count, and schedule straight into your calendar."}
            </p>
          </div>

          {/* Underline Tab Bar (inspired by Ref 2 & Ref 3) */}
          <div
            role="tablist"
            aria-label="Content formats showcase"
            className="mt-10 flex flex-wrap justify-center gap-2 border-b border-slate-200 pb-px"
          >
            {showcaseTabs.map((tab) => {
              const Icon = tab.icon;
              const active = showcaseTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setShowcaseTab(tab.id)}
                  className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
                    active
                      ? "border-rail text-rail-ink"
                      : "border-transparent text-slate-500 hover:text-slate-900"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Tab Panel Stage */}
          <div className="mt-8 rounded-2xl bg-gradient-to-br from-slate-50 via-teal-50/40 to-sky-50/40 p-6 sm:p-8">
            {showcaseTab === "video" && (
              <div className="grid gap-6 md:grid-cols-12 md:items-center">
                <div className="space-y-3 md:col-span-5">
                  <div className="text-xs font-semibold text-teal-800">
                    {isId ? "Per detik & teks utuh" : "Timecoded & full text"}
                  </div>
                  <h3 className="text-xl font-semibold text-slate-950">
                    {isId
                      ? "Skrip video Reels, TikTok, dan Shorts terukur per detik"
                      : "Reels, TikTok, and Shorts scripts broken down by seconds"}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600">
                    {isId
                      ? "Tentukan durasi target (opsional), lalu baca naskah dalam tabel timecode lengkap dengan visual cue atau dalam tampilan teks utuh."
                      : "Set an optional target duration, then read the script as a timecoded breakdown with visual cues or switch to full continuous text."}
                  </p>
                </div>
                <div className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-5 text-xs shadow-sm md:col-span-7">
                  {[
                    {
                      time: "00:00 - 00:04",
                      beat: "Hook",
                      line: isId
                        ? "Masih bingung bikin caption yang konsisten tiap hari?"
                        : "Still spending an hour rewriting every caption to match your brand?",
                    },
                    {
                      time: "00:04 - 00:22",
                      beat: isId ? "Isi utama" : "Core value",
                      line: isId
                        ? "Atur Brand DNA sekali, dan biarkan guardrail memeriksa setiap kata secara otomatis."
                        : "Set your Brand DNA once, and let guardrails check every draft automatically.",
                    },
                    {
                      time: "00:22 - 00:30",
                      beat: "CTA",
                      line: isId
                        ? "Coba gratis sekarang lewat tautan di profil."
                        : "Try it free today via the link in bio.",
                    },
                  ].map((row) => (
                    <div
                      key={row.time}
                      className="flex flex-col gap-1 rounded-lg bg-slate-50 p-3 sm:flex-row sm:items-start sm:gap-3"
                    >
                      <span className="shrink-0 rounded bg-teal-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-teal-900">
                        {row.time}
                      </span>
                      <div>
                        <span className="font-semibold text-slate-900">
                          {row.beat}:
                        </span>{" "}
                        <span className="text-slate-600">{row.line}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {showcaseTab === "carousel" && (
              <div className="grid gap-6 md:grid-cols-12 md:items-center">
                <div className="space-y-3 md:col-span-5">
                  <div className="text-xs font-semibold text-teal-800">
                    {isId ? "Jumlah slide fleksibel" : "Custom slide count"}
                  </div>
                  <h3 className="text-xl font-semibold text-slate-950">
                    {isId
                      ? "Atur 3 hingga 20 slide lengkap dengan arahan visual"
                      : "Generate 3 to 20 structured slides with visual cues"}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600">
                    {isId
                      ? "Setiap slide tersusun dari cover pembuka, poin inti, hingga penutup CTA siap simpan beserta caption pendamping."
                      : "Every deck flows from a scroll-stopping cover through core points to a save-worthy CTA slide and companion caption."}
                  </p>
                </div>
                <div className="grid gap-2.5 sm:grid-cols-3 md:col-span-7">
                  {[
                    {
                      num: "Slide 1",
                      title: isId ? "Cover pembuka" : "Scroll-stopping cover",
                      desc: isId
                        ? "3 kesalahan nada suara brand"
                        : "3 brand voice mistakes",
                    },
                    {
                      num: "Slide 2-5",
                      title: isId ? "Poin inti" : "Core insights",
                      desc: isId
                        ? "Penjelasan ringkas & contoh nyata"
                        : "Concise takeaways & examples",
                    },
                    {
                      num: "Slide 6",
                      title: isId ? "Ringkasan & CTA" : "Summary & CTA",
                      desc: isId
                        ? "Simpan panduan ini untuk tim"
                        : "Save this checklist for your team",
                    },
                  ].map((s) => (
                    <div
                      key={s.num}
                      className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                    >
                      <div className="font-mono text-[11px] font-semibold text-teal-800">
                        {s.num}
                      </div>
                      <div className="mt-1.5 text-sm font-semibold text-slate-900">
                        {s.title}
                      </div>
                      <p className="mt-1 text-xs text-slate-600">{s.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {showcaseTab === "caption" && (
              <div className="grid gap-6 md:grid-cols-12 md:items-center">
                <div className="space-y-3 md:col-span-5">
                  <div className="text-xs font-semibold text-teal-800">
                    {isId ? "Siap tayang" : "Publish-ready"}
                  </div>
                  <h3 className="text-xl font-semibold text-slate-950">
                    {isId
                      ? "Caption terstruktur dari hook hingga CTA"
                      : "Structured captions from opening hook to CTA"}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600">
                    {isId
                      ? "Dirancang agar mudah dibaca di feed Instagram, TikTok, maupun LinkedIn tanpa melanggar satu pun aturan glosarium."
                      : "Formatted for readability across Instagram, TikTok, and LinkedIn while respecting every glossary rule."}
                  </p>
                </div>
                <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 text-sm shadow-sm md:col-span-7">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <FileText className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                    {isId ? "Contoh caption" : "Sample caption"}
                  </div>
                  <p className="font-semibold text-slate-900">
                    {isId
                      ? "Konsistensi suara brand tidak harus makan waktu berjam-jam."
                      : "Consistent brand voice does not have to take hours of editing."}
                  </p>
                  <p className="text-xs leading-relaxed text-slate-600">
                    {isId
                      ? "Dengan Brand DNA dan daftar istilah yang rapi, setiap anggota tim bisa menulis copy yang langsung terasa pas sejak draf pertama."
                      : "With a clear Brand DNA and shared glossary, anyone on your team can write publish-ready copy from the very first draft."}
                  </p>
                  <p className="text-xs font-semibold text-teal-800">
                    {isId
                      ? "Simpan postingan ini sebagai pengingat sebelum rilis kampanye berikutnya."
                      : "Save this post before your next campaign launch."}
                  </p>
                </div>
              </div>
            )}

            {showcaseTab === "calendar" && (
              <div className="grid gap-6 md:grid-cols-12 md:items-center">
                <div className="space-y-3 md:col-span-5">
                  <div className="text-xs font-semibold text-teal-800">
                    {isId ? "Jadwal terpusat" : "Central schedule"}
                  </div>
                  <h3 className="text-xl font-semibold text-slate-950">
                    {isId
                      ? "Simpan dan atur jadwal tayang di Kalender copy"
                      : "Save and organize every draft in Copy calendar"}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600">
                    {isId
                      ? "Pantau seluruh naskah berdasarkan tanggal, kanal, dan status (Draf, Terjadwal, Tayang) dalam tampilan kalender maupun daftar."
                      : "Track every approved piece of copy by date, channel, and status (Draft, Scheduled, Published) in calendar or list view."}
                  </p>
                </div>
                <div className="grid gap-2.5 sm:grid-cols-3 md:col-span-7">
                  {(isId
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
                          dot: "bg-teal-600",
                        },
                        {
                          day: "Jum 18",
                          tag: "Caption",
                          title: "Promo akhir pekan",
                          dot: "bg-slate-400",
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
                          dot: "bg-teal-600",
                        },
                        {
                          day: "Fri 18",
                          tag: "Caption",
                          title: "Weekend promo post",
                          dot: "bg-slate-400",
                        },
                      ]
                  ).map((slot) => (
                    <div
                      key={slot.day}
                      className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                    >
                      <div className="text-[11px] font-medium text-slate-500">
                        {slot.day}
                      </div>
                      <div className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                        <span
                          className={`h-1.5 w-1.5 shrink-0 rounded-full ${slot.dot}`}
                          aria-hidden="true"
                        />
                        <span className="truncate">{slot.title}</span>
                      </div>
                      <div className="mt-1 text-xs text-slate-500">
                        {slot.tag}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* 6. Clean Pricing Section on Pure White */}
        <section
          id="pricing"
          className="border-t border-slate-100 bg-white py-20"
        >
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h2 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                {t.landing.pricingHeading}
              </h2>
              <p className="mt-2.5 text-base text-slate-600">
                {t.landing.pricingSub}
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-2">
              {/* Free Card */}
              <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-8">
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    {t.landing.freeTitle}
                  </div>
                  <div className="mt-2 text-4xl font-semibold tracking-tight text-slate-950">
                    {t.landing.freePrice}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {t.landing.freeDesc}
                  </p>
                  <ul className="mt-6 space-y-3 border-t border-slate-100 pt-6 text-sm text-slate-800">
                    {freeFeatures.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-teal-700"
                          aria-hidden="true"
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  disabled={checkingAuth}
                  onClick={() => void handleEnterWorkspace()}
                  className="mt-8 inline-flex h-11 w-full items-center justify-center rounded-full border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-900 transition hover:bg-slate-50 disabled:opacity-60"
                >
                  {primaryCtaLabel}
                </button>
              </div>

              {/* Pro Card with Subtle Deep Teal Gradient */}
              <div className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-[#0D282C] via-[#0F494F] to-[#0E7490] p-8 text-white shadow-[0_18px_48px_rgba(15,90,94,0.22)]">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-teal-200">
                      {t.landing.proTitle}
                    </span>
                    <span className="rounded-full bg-white/15 px-3 py-0.5 text-xs font-semibold text-white">
                      {isId ? "Paling populer" : "Most popular"}
                    </span>
                  </div>
                  <div className="mt-2 text-4xl font-semibold tracking-tight text-white">
                    {t.landing.proPrice}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-teal-50/85">
                    {t.landing.proDesc}
                  </p>
                  <ul className="mt-6 space-y-3 border-t border-white/15 pt-6 text-sm text-white">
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
                  disabled={checkingAuth}
                  onClick={() => void handleEnterWorkspace()}
                  className="mt-8 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-slate-950 transition hover:bg-teal-50 disabled:opacity-60"
                >
                  <PenLine className="h-4 w-4" aria-hidden="true" />
                  {authSession ? t.landing.openWorkspace : t.landing.proCta}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 7. Minimal FAQ Section on Cool-White Tint */}
        <section id="faq" className="border-t border-slate-100 bg-slate-50/70 py-20">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h2 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                {isId ? "Pertanyaan umum" : "Common questions"}
              </h2>
            </div>

            <div className="mt-10 divide-y divide-slate-200 border-y border-slate-200">
              {faqs.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 py-5 text-left transition hover:text-rail-ink"
                    >
                      <span className="text-[15px] font-semibold text-slate-900">
                        {item.q}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                          isOpen ? "rotate-180 text-slate-900" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <div className="pb-5 text-sm leading-relaxed text-slate-600">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 8. Full-Bleed Gradient Closing CTA Banner */}
        <section className="bg-gradient-to-r from-[#0F5A5E] via-[#0E7490] to-[#0D3D42] py-16 text-white">
          <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-6 px-4 text-center sm:px-6 md:flex-row md:text-left lg:px-8">
            <div className="max-w-xl">
              <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                {isId
                  ? "Siap menjaga suara brand tetap konsisten?"
                  : "Ready to keep every channel unmistakably on-brand?"}
              </h2>
              <p className="mt-2 text-sm text-teal-50/90">
                {t.landing.heroFootnote}
              </p>
            </div>
            <button
              type="button"
              disabled={checkingAuth}
              onClick={() => void handleEnterWorkspace()}
              className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-white px-7 text-sm font-semibold text-slate-950 shadow-md transition hover:bg-teal-50 disabled:opacity-60"
            >
              {primaryCtaLabel}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      </main>

      {/* 9. Clean Dark Slate Footer */}
      <footer className="bg-[#0B1C20] text-slate-300">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-4 py-10 text-xs sm:flex-row sm:items-center sm:px-6 lg:px-8">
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
            <button
              type="button"
              onClick={() => void handleEnterWorkspace()}
              className="hover:text-white"
            >
              {primaryCtaLabel}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
