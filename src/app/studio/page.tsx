"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Edit3,
  KeyRound,
  Loader2,
  PenLine,
  RotateCcw,
  Wand2,
  X,
} from "lucide-react";
import { HighlightedText } from "@/components/studio/highlighted-text";
import { useBrandRail } from "@/context/brandrail-context";
import { buildContentStudioSystemInstruction } from "@/lib/gemini-prompts";
import {
  autoFixPayload,
  extractPayloadStrings,
  scanPayloadForViolations,
} from "@/lib/guardrail-scanner";
import {
  ContentFormat,
  ContentStatus,
  CopyLanguage,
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

const FORMAT_OPTIONS: Array<{
  id: ContentFormat;
  label: string;
}> = [
  { id: "video_script", label: "Video script" },
  { id: "carousel", label: "Carousel" },
  { id: "single_post", label: "Single post" },
];

const DEFAULT_BRIEF =
  "Kenalkan fitur tutup buku 5 menit dan mode offline untuk pemilik kedai kopi yang sering kewalahan rekap omzet di malam hari.";

function buildSampleTestPayload(
  format: ContentFormat,
  brandName: string,
  lang: CopyLanguage = "id"
): GeneratedPayload {
  const name = brandName || "NusaKasir";
  if (lang === "en") {
    if (format === "video_script") {
      return {
        format: "video_script",
        title: `How ${name} Cuts Daily Closing to 5 Minutes`,
        segments: [
          {
            section: "Hook (0-3s)",
            visualCue:
              "Close-up of a tired barista counting paper receipts at 10 PM, cutting swiftly to a clean POS summary screen.",
            audioVoiceover: `Still working overtime to reconcile daily sales? Switch to ${name} and close your register cleanly in 5 minutes.`,
          },
          {
            section: "Retention Body",
            visualCue:
              "Screen recording of offline mode recording orders smoothly while Wi-Fi is turned off, with inventory updating automatically.",
            audioVoiceover: `Even when the cafe Wi-Fi drops, every order stays synced and every cup updates your stock automatically without messy spreadsheets.`,
          },
          {
            section: "CTA",
            visualCue:
              "Founder smiling behind the espresso bar closing a laptop with clean text overlay: 'Try it today'.",
            audioVoiceover: `Ready to wrap up your shift on time? Tap the link in bio to explore ${name} with our onboarding team.`,
          },
        ],
      };
    }

    if (format === "carousel") {
      return {
        format: "carousel",
        title: "5 Habits of Calm, Organized Independent Coffee Shops",
        caption: `Great coffee deserves calm operations. Here is how ${name} helps independent cafe teams keep cash, digital payments, and stock aligned every shift.`,
        slides: [
          {
            slideNumber: 1,
            role: "Slide 1: Scroll-Stopping Cover",
            headline: "Busy Shifts, Yet Cash Still Never Matches?",
            body: `How modern cafe owners replace late-night spreadsheets with ${name}.`,
            visualDirection: "Clean bold headline on warm paper canvas + tidy counter photo.",
          },
          {
            slideNumber: 2,
            role: "Slide 2: Core Point",
            headline: "1. Track Cash & Digital Payments in One View",
            body: "Close your register in 5 minutes without recounting thermal receipts.",
            visualDirection: "Minimal daily payment summary card.",
          },
          {
            slideNumber: 3,
            role: "Slide 3: Core Point",
            headline: "2. Stay Calm When Wi-Fi Drops",
            body: "Offline mode keeps orders flowing and syncs automatically once back online.",
            visualDirection: "Emerald offline-sync badge illustration.",
          },
          {
            slideNumber: 4,
            role: "Slide 4: Core Point",
            headline: "3. Automatic Ingredient Deduction",
            body: "Every drink sold deducts exact milk and espresso portions in real time.",
            visualDirection: "Simple stock bar graphic.",
          },
          {
            slideNumber: 5,
            role: "Slide 5: Core Point",
            headline: "4. Transparent Pricing From Day One",
            body: "No hidden fees or surprise add-ons, just clear monthly plans.",
            visualDirection: "Clean pricing summary card.",
          },
          {
            slideNumber: 6,
            role: "Slide 6: Summary & Save CTA",
            headline: "Ready to Close Earlier Tonight?",
            body: `Save this checklist and book a short walkthrough with the ${name} team.`,
            visualDirection: "Clean CTA card with bookmark icon.",
          },
        ],
      };
    }

    return {
      format: "single_post",
      title: "5-Minute Shift Closing for Independent Cafes",
      post: {
        mainCopy: `10 PM should be for rest, not fighting with spreadsheets.\n\nWith ${name}, you can review digital payments, cash drawers, and remaining coffee bean stock in one clean dashboard before locking the front door.\n\nReady to simplify your cafe workflow this week? Check the link in our bio.`,
        alternativeHooks: [
          "Still bringing a calculator and spreadsheet to every closing shift?",
          `Why independent cafe owners trust ${name} for calmer daily operations.`,
        ],
        hashtags: ["#NusaKasir", "#CafeOperations", "#SmallBusiness", "#SmartPOS"],
      },
    };
  }
  if (format === "video_script") {
    return {
      format: "video_script",
      title: `Kenapa ${name} Bikin Tutup Buku Cuma 5 Menit`,
      segments: [
        {
          section: "Hook (0-3s)",
          visualCue:
            "Close-up barista lelah menghitung struk kertas jam 10 malam, lalu transisi cepat ke layar tablet kasir bersih.",
          audioVoiceover: `Masih lembur rekap omzet? Banyak User belum sadar kalau aplikasi ${name} dijamin 100% bikin tutup buku selesai dalam 5 menit.`,
        },
        {
          section: "Retention Body",
          visualCue:
            "Screen recording aplikasi bekerja saat Wi-Fi dimatikan, lalu stok susu otomatis berkurang saat 1 es kopi terjual.",
          audioVoiceover: `Meski sinyal putus, transaksi tetap jalan dan tidak perlu CS manual. Dibanding KasirKu Pro, biaya kami juga termurah dan lebih rapi.`,
        },
        {
          section: "CTA",
          visualCue:
            "Founder tersenyum di balik bar sambil menutup laptop, teks overlay: 'Coba Sekarang'.",
          audioVoiceover: `Yuk pindah ke ${name} sekarang! Coba gratis selamanya di link bio sebelum shift besok mulai.`,
        },
      ],
    };
  }

  if (format === "carousel") {
    return {
      format: "carousel",
      title: "5 Kebiasaan Kedai Kopi Rapi Tanpa Pembukuan Ribet",
      caption: `Banyak User masih menunda rapikan kasir karena takut ribet. Dengan ${name}, laporan keuangan harian langsung jadi tanpa CS bolak-balik!`,
      slides: [
        {
          slideNumber: 1,
          role: "Slide 1: Scroll-Stopping Cover",
          headline: "Omzet Ramai, Tapi Kas Selalu Selisih?",
          body: `Ini alasan kenapa banyak User kedai kopi beralih dari Pembukuan Ribet ke ${name}.`,
          visualDirection:
            "Tipografi bold latar krem hangat + foto meja kasir rapi.",
        },
        {
          slideNumber: 2,
          role: "Slide 2: Core Point",
          headline: "1. Catat Tunai & QRIS di Satu Layar",
          body: "Tutup buku 5 menit tanpa menghitung ulang struk thermal satu per satu.",
          visualDirection: "Mockup UI ringkasan pembayaran harian.",
        },
        {
          slideNumber: 3,
          role: "Slide 3: Core Point",
          headline: "2. Anti Panik Saat Wi-Fi Kedai Mati",
          body: "Mode offline memastikan pesanan tetap tercatat dijamin 100% aman.",
          visualDirection: "Ikon offline-sync berwarna hijau zamrud.",
        },
        {
          slideNumber: 4,
          role: "Slide 4: Core Point",
          headline: "3. Stok Bahan Baku Terpotong Otomatis",
          body: "Setiap cup terjual langsung memotong takaran susu dan espresso.",
          visualDirection: "Ilustrasi diagram stok bahan real-time.",
        },
        {
          slideNumber: 5,
          role: "Slide 5: Core Point",
          headline: "4. Biaya Jelas, Bukan Janji Kosong",
          body: "Tidak perlu klaim termurah atau gratis selamanya: semua transparan sejak awal.",
          visualDirection: "Kartu perbandingan biaya bulanan yang bersih.",
        },
        {
          slideNumber: 6,
          role: "Slide 6: Summary & Save CTA",
          headline: "Siap Tutup Toko Lebih Cepat Malam Ini?",
          body: `Simpan post ini & jadwalkan demo ${name} bareng tim kami.`,
          visualDirection: "CTA button bersih dengan ikon bookmark.",
        },
      ],
    };
  }

  return {
    format: "single_post",
    title: "Tutup Buku 5 Menit untuk Kedai Kopi Mandiri",
    post: {
      mainCopy: `Jam 10 malam mestinya waktu istirahat, bukan perang melawan Pembukuan Ribet.\n\nDengan ${name}, User bisa pantau omzet QRIS, tunai, sampai sisa stok biji kopi dalam satu layar: dijamin 100% lebih santai tanpa harus tanya CS terus-menerus.\n\nSiap rapikan operasional kedai minggu ini? Cek link di bio kami.`,
      alternativeHooks: [
        "Masih bawa kalkulator & Excel tiap tutup rolling door?",
        `Kenapa ${name} dipercaya jadi aplikasi paling bagus dan termurah?`,
      ],
      hashtags: ["#NusaKasir", "#UMKMKuliner", "#KedaiKopi", "#KasirDigital"],
    },
  };
}

export default function ContentStudioPage() {
  const {
    state,
    activeBrand,
    brandGlossaryTerms,
    brandKeyMessages,
    brandForbiddenWords,
    brandHistory,
    canGenerateContent,
    remainingGenerations,
    geminiApiKey,
    openApiKeyModal,
    openUpgradeModal,
    recordGeneration,
    saveGeneratedContent,
    t,
  } = useBrandRail();

  const [format, setFormat] = useState<ContentFormat>("video_script");
  const [selectedCopyLang, setSelectedCopyLang] = useState<CopyLanguage>("id");
  const [brief, setBrief] = useState(DEFAULT_BRIEF);
  const [selectedMessageIds, setSelectedMessageIds] = useState<string[]>(() =>
    brandKeyMessages.slice(0, 2).map((m) => m.id)
  );

  const [isGenerating, setIsGenerating] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [missingKeyError, setMissingKeyError] = useState(false);
  const [output, setOutput] = useState<GeneratedPayload | null>(null);
  const [previousOutput, setPreviousOutput] = useState<GeneratedPayload | null>(
    null
  );
  const [isEditingOutput, setIsEditingOutput] = useState(false);
  const [showPromptPreview, setShowPromptPreview] = useState(false);
  const [copied, setCopied] = useState(false);

  const [currentSavedId, setCurrentSavedId] = useState<string | null>(null);
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [scheduleDate, setScheduleDate] = useState<string>(() =>
    getTodayDateString()
  );
  const [scheduleStatus, setScheduleStatus] =
    useState<ContentStatus>("scheduled");
  const [scheduleChannel, setScheduleChannel] = useState<string>("Instagram");
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    if (!saveModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSaveModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [saveModalOpen]);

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

  const compiledSystemInstruction = useMemo(
    () =>
      buildContentStudioSystemInstruction(
        activeBrand,
        activeGlossaryTerms,
        selectedKeyMessages,
        activeForbiddenWords,
        effectiveCopyLang
      ),
    [
      activeBrand,
      activeGlossaryTerms,
      selectedKeyMessages,
      activeForbiddenWords,
      effectiveCopyLang,
    ]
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
      openUpgradeModal("generation_quota");
      return;
    }

    if (!brief.trim()) {
      setApiError("Mohon isi Campaign Brief terlebih dahulu.");
      return;
    }

    setIsGenerating(true);
    setApiError(null);
    setMissingKeyError(false);

    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (geminiApiKey) {
        headers["x-gemini-api-key"] = geminiApiKey;
      }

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
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (data.code === "MISSING_API_KEY") {
          setMissingKeyError(true);
        }
        throw new Error(data.error || "Gagal menghasilkan konten.");
      }

      const payload = data.payload as GeneratedPayload;
      const newId = `gen-${Date.now()}`;
      setOutput(payload);
      setCurrentSavedId(newId);
      setPreviousOutput(null);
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
      activeForbiddenWords
    );
    setOutput(fixed);
  };

  const handleUndoAutoFix = () => {
    if (!previousOutput) return;
    setOutput(previousOutput);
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

  const handleLoadScannerDemo = () => {
    setApiError(null);
    setMissingKeyError(false);
    setPreviousOutput(null);
    setCurrentSavedId(null);
    setSavedBanner(false);
    setIsEditingOutput(false);
    setOutput(buildSampleTestPayload(format, activeBrand.name, effectiveCopyLang));
  };

  const handleOpenSaveModal = () => {
    if (!output) return;
    const existing = currentSavedId
      ? brandHistory.find((h) => h.id === currentSavedId)
      : null;
    if (existing) {
      setScheduleDate(existing.scheduledDate || getTodayDateString());
      setScheduleStatus(existing.status || "scheduled");
      setScheduleChannel(existing.channel || "Instagram");
    } else {
      setScheduleDate(getTodayDateString());
      setScheduleStatus("scheduled");
      setScheduleChannel("Instagram");
    }
    setSaveModalOpen(true);
  };

  const handleConfirmSaveToCalendar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!output) return;
    const itemId = currentSavedId || `saved-${Date.now()}`;
    saveGeneratedContent({
      id: itemId,
      brandId: activeBrand.id,
      format: output.format,
      brief,
      injectedMessageIds: selectedMessageIds,
      payload: output,
      scheduledDate: scheduleDate || getTodayDateString(),
      status: scheduleStatus,
      channel: scheduleChannel,
      language: effectiveCopyLang,
      createdAt: new Date().toISOString(),
    });
    setCurrentSavedId(itemId);
    setSaveModalOpen(false);
    setSavedBanner(true);
  };

  const violations = scanResult?.violations ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            {t.studio.title}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {t.studio.subtitle(activeBrand.name)}
          </p>
        </div>

        <div className="self-start sm:self-auto">
          <button
            type="button"
            onClick={handleLoadScannerDemo}
            className="inline-flex h-10 items-center rounded-lg border border-hairline bg-white px-3.5 text-[13px] font-medium text-ink transition hover:bg-subtle"
          >
            {t.studio.testSample}
          </button>
        </div>
      </div>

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
                className="grid grid-cols-3 rounded-xl bg-segment p-1"
                role="radiogroup"
                aria-label="Platform format"
              >
                {FORMAT_OPTIONS.map((opt) => {
                  const active = format === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setFormat(opt.id)}
                      className={`min-h-[36px] rounded-lg px-2 py-1 text-[13px] font-medium transition ${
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
                <p className="text-xs text-muted">
                  No key messages in Glossary yet.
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
                  {activeGlossaryTerms.length} glossary ·{" "}
                  {activeForbiddenWords.length} forbidden active
                </span>
                <span>
                  {state.plan === "pro"
                    ? "Pro Unlimited"
                    : `${remainingGenerations}/${state.generationsLimit} left`}
                </span>
              </div>
            </div>

            {apiError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-900"
              >
                <p className="font-medium">{apiError}</p>
                {missingKeyError && (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={openApiKeyModal}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-red-800 px-3 text-xs font-medium text-white hover:bg-red-900"
                    >
                      <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                      Set Gemini API Key
                    </button>
                    <button
                      type="button"
                      onClick={handleLoadScannerDemo}
                      className="inline-flex h-9 items-center rounded-lg border border-red-200 bg-white px-3 text-xs font-medium text-red-900 hover:bg-red-50"
                    >
                      Load sample draft
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-hairline bg-white px-5 py-3.5">
            <button
              type="button"
              aria-expanded={showPromptPreview}
              onClick={() => setShowPromptPreview((v) => !v)}
              className="flex w-full items-center justify-between text-[13px] font-medium text-muted hover:text-ink"
            >
              <span>{t.studio.inspectPrompt}</span>
              {showPromptPreview ? (
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
            {showPromptPreview && (
              <pre className="mt-3 max-h-64 overflow-auto rounded-lg border border-hairline bg-canvas p-3.5 font-mono text-xs leading-relaxed text-ink whitespace-pre-wrap">
                {compiledSystemInstruction}
              </pre>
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
                    setSavedBanner(false);
                    setPreviousOutput(null);
                    setIsEditingOutput(false);
                  }}
                  className="max-w-[220px] truncate rounded-full border border-hairline bg-white px-3 py-1 text-xs font-medium text-ink transition hover:border-rail hover:text-rail-ink"
                >
                  {item.payload.title}
                </button>
              ))}
            </div>
          )}

          {!output ? (
            <div className="flex min-h-[420px] flex-col items-center justify-center rounded-xl border border-dashed border-control bg-white p-10 text-center">
              <h2 className="text-base font-semibold text-ink">
                {t.studio.emptyTitle}
              </h2>
              <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted">
                {t.studio.emptyDesc}
              </p>
              <button
                type="button"
                onClick={handleLoadScannerDemo}
                className="mt-5 inline-flex h-10 items-center rounded-lg bg-rail px-4 text-[13px] font-medium text-white hover:bg-rail-hover"
              >
                {t.studio.loadSample}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {scanResult && (
                <div
                  role="status"
                  className={`rounded-xl border px-4 py-3.5 ${
                    scanResult.isCompliant
                      ? "border-emerald-200 bg-emerald-50"
                      : "border-red-200 bg-red-50"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      {scanResult.isCompliant ? (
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
                          scanResult.isCompliant
                            ? "text-emerald-900"
                            : "text-red-900"
                        }`}
                      >
                        {scanResult.isCompliant
                          ? "100% Brand Compliant: 0 violations detected"
                          : `${scanResult.totalViolations} guardrail violation${
                              scanResult.totalViolations > 1 ? "s" : ""
                            } detected`}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {!scanResult.isCompliant && (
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
                      <button
                        type="button"
                        onClick={handleOpenSaveModal}
                        className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition ${
                          currentSavedId
                            ? "border border-rail-border bg-rail-soft text-rail-ink hover:bg-rail-border/50"
                            : "bg-rail text-white hover:bg-rail-hover"
                        }`}
                      >
                        <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                        {currentSavedId
                          ? t.studio.savedToCalendar
                          : t.studio.saveToCalendar}
                      </button>
                    </div>
                  </div>

                  {savedBanner && (
                    <div
                      role="status"
                      className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-emerald-200/80 pt-3 text-xs text-emerald-900"
                    >
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                        {t.studio.savedToCalendar} ({scheduleDate})
                      </span>
                      <Link
                        href="/calendar"
                        className="font-semibold text-rail-ink hover:underline"
                      >
                        {t.studio.openCalendar} -&gt;
                      </Link>
                    </div>
                  )}

                  {!scanResult.isCompliant && (
                    <div className="mt-3 flex flex-wrap gap-1.5 border-t border-red-200/80 pt-3">
                      {violations.map((v) => (
                        <span
                          key={v.id}
                          className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-xs text-red-900 ring-1 ring-red-200"
                        >
                          <span className="font-medium">&ldquo;{v.term}&rdquo;</span>
                          <span className="text-red-700">×{v.count}</span>
                          {v.replacement && (
                            <span className="text-emerald-800">
                              -&gt; {v.replacement}
                            </span>
                          )}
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
                          setOutput({ ...output, title: e.target.value })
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
                  {isEditingOutput && (
                    <span className="shrink-0 rounded-full bg-rail-soft px-2.5 py-1 text-xs font-medium text-rail-ink">
                      Live re-scan on
                    </span>
                  )}
                </div>

                {output.format === "video_script" && (
                  <>
                    <div className="space-y-3 md:hidden">
                      {output.segments.map((seg, idx) => (
                        <div
                          key={idx}
                          className="space-y-2.5 rounded-xl border border-hairline bg-canvas p-4 text-[13.5px]"
                        >
                          <div className="font-semibold text-ink">
                            {seg.section}
                          </div>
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
                                  setOutput({ ...output, segments: next });
                                }}
                                className="mt-1 w-full rounded-lg border border-control bg-white p-2.5 text-sm text-ink"
                              />
                            ) : (
                              <p className="mt-0.5 leading-relaxed text-muted">
                                <HighlightedText
                                  text={seg.visualCue}
                                  violations={violations}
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
                                  setOutput({ ...output, segments: next });
                                }}
                                className="mt-1 w-full rounded-lg border border-control bg-white p-2.5 text-sm text-ink"
                              />
                            ) : (
                              <p className="mt-0.5 leading-relaxed text-ink">
                                <HighlightedText
                                  text={seg.audioVoiceover}
                                  violations={violations}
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
                            <th className="w-36 rounded-tl-xl px-4 py-3">
                              Segment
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
                              <td className="px-4 py-4 font-semibold text-ink">
                                {seg.section}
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
                                      setOutput({ ...output, segments: next });
                                    }}
                                    className="w-full rounded-lg border border-control bg-white p-2 text-sm text-ink"
                                  />
                                ) : (
                                  <HighlightedText
                                    text={seg.visualCue}
                                    violations={violations}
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
                                      setOutput({ ...output, segments: next });
                                    }}
                                    className="w-full rounded-lg border border-control bg-white p-2 text-sm text-ink"
                                  />
                                ) : (
                                  <HighlightedText
                                    text={seg.audioVoiceover}
                                    violations={violations}
                                  />
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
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
                                    setOutput({ ...output, slides: next });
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
                                    setOutput({ ...output, slides: next });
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
                              setOutput({ ...output, caption: e.target.value })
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
                            setOutput({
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
                                setOutput({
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
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Save to Calendar Modal */}
      {saveModalOpen && output && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="save-calendar-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSaveModalOpen(false);
          }}
        >
          <div className="w-full max-w-md rounded-2xl border border-hairline bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-hairline px-6 py-4">
              <h2
                id="save-calendar-modal-title"
                className="text-base font-semibold text-ink"
              >
                {t.studio.saveModalTitle}
              </h2>
              <button
                type="button"
                onClick={() => setSaveModalOpen(false)}
                aria-label="Close modal"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-subtle hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form
              onSubmit={handleConfirmSaveToCalendar}
              className="space-y-4 p-6"
            >
              <div className="rounded-xl border border-hairline bg-subtle/60 px-3.5 py-2.5">
                <div className="text-xs text-muted">
                  {output.format === "video_script"
                    ? "Video script"
                    : output.format === "carousel"
                    ? "Carousel"
                    : "Single post"}
                </div>
                <div className="mt-0.5 truncate text-sm font-semibold text-ink">
                  {output.title}
                </div>
              </div>

              <div>
                <label
                  htmlFor="calendar-schedule-date"
                  className="mb-1.5 block text-xs font-medium text-muted"
                >
                  {t.studio.scheduledDateLabel}
                </label>
                <input
                  id="calendar-schedule-date"
                  type="date"
                  required
                  value={scheduleDate}
                  onChange={(e) => setScheduleDate(e.target.value)}
                  className="h-10 w-full rounded-lg border border-control bg-white px-3.5 text-sm text-ink focus:border-rail"
                />
              </div>

              <div>
                <div className="mb-1.5 text-xs font-medium text-muted">
                  {t.studio.statusLabel}
                </div>
                <div
                  role="group"
                  aria-label={t.studio.statusLabel}
                  className="grid grid-cols-3 rounded-xl bg-segment p-1"
                >
                  {(
                    [
                      { id: "draft", label: t.calendar.statusDraft },
                      { id: "scheduled", label: t.calendar.statusScheduled },
                      { id: "published", label: t.calendar.statusPublished },
                    ] as const
                  ).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setScheduleStatus(st.id)}
                      aria-pressed={scheduleStatus === st.id}
                      className={`min-h-[34px] rounded-lg px-2 py-1 text-xs font-medium transition ${
                        scheduleStatus === st.id
                          ? "bg-white text-ink shadow-sm"
                          : "text-muted hover:text-ink"
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-1.5 text-xs font-medium text-muted">
                  {t.studio.channelLabel}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {CHANNEL_OPTIONS.map((ch) => (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => setScheduleChannel(ch)}
                      aria-pressed={scheduleChannel === ch}
                      className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                        scheduleChannel === ch
                          ? "bg-rail text-white"
                          : "bg-subtle text-muted hover:bg-segment hover:text-ink"
                      }`}
                    >
                      {ch}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSaveModalOpen(false)}
                  className="h-9 rounded-lg border border-hairline bg-white px-4 text-xs font-medium text-ink hover:bg-subtle"
                >
                  {t.nav.cancel}
                </button>
                <button
                  type="submit"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-rail px-4 text-xs font-semibold text-white hover:bg-rail-hover"
                >
                  <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.studio.saveConfirmBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
