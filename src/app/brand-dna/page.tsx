"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Copy,
  Edit3,
  Loader2,
  Lock,
  LockOpen,
  Plus,
  Save,
  Trash2,
  Upload,
  Wand2,
  X,
} from "lucide-react";
import { ImportGuidelinesModal } from "@/components/brand-dna/import-guidelines-modal";
import { LanguageSelect } from "@/components/ui/language-select";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useBrandRail } from "@/context/brandrail-context";
import {
  BRAND_ARCHETYPES,
  VOICE_SLIDERS,
  generateInstantVoicePreview,
} from "@/lib/voice-matrix";
import {
  ArchetypeId,
  CopyLanguage,
  UserPersona,
  VoiceDimensions,
  VoicePillar,
} from "@/types/brandrail";

type BrandDnaTab = "voice" | "pillars" | "persona" | "profile";

const PERSONA_CHANNELS = [
  "Instagram",
  "TikTok",
  "LinkedIn",
  "WhatsApp",
  "YouTube",
  "Email",
  "Website",
];

const EMPTY_PERSONA: UserPersona = {
  personaName: "",
  roleOrSegment: "",
  ageRange: "",
  location: "",
  goals: [],
  painPoints: [],
  preferredChannels: [],
  decisionTriggers: "",
};

export default function BrandDnaPage() {
  const {
    activeBrand,
    displayBrandName,
    updateActiveBrand,
    geminiApiKey,
    uiLanguage,
    isGuest,
    isPro,
    canAddVoicePillar,
    openUpgradeModal,
    t,
  } = useBrandRail();

  const [activeTab, setActiveTab] = useState<BrandDnaTab>(() =>
    activeBrand.name.trim() ? "voice" : "profile"
  );
  const [previewLang, setPreviewLang] = useState<CopyLanguage>("id");
  const [goalInput, setGoalInput] = useState("");
  const [painInput, setPainInput] = useState("");
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [pendingDeletePillar, setPendingDeletePillar] = useState<{
    id: string;
    title: string;
  } | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const tab = params.get("tab");
    if (
      tab === "voice" ||
      tab === "pillars" ||
      tab === "persona" ||
      tab === "profile"
    ) {
      setActiveTab(tab);
    } else if (!activeBrand.name.trim()) {
      setActiveTab("profile");
    }
  }, [activeBrand.name]);

  const persona: UserPersona = activeBrand.userPersona ?? EMPTY_PERSONA;

  const updatePersona = (patch: Partial<UserPersona>) => {
    const next: UserPersona = { ...persona, ...patch };
    const summaryParts = [
      next.personaName,
      next.roleOrSegment,
      next.ageRange,
      next.location,
    ].filter(Boolean);
    updateActiveBrand({
      userPersona: next,
      ...(summaryParts.length > 0
        ? { targetAudience: summaryParts.join(", ") }
        : {}),
    });
  };

  const handleAddGoal = () => {
    const trimmed = goalInput.trim();
    if (!trimmed) return;
    updatePersona({ goals: [...persona.goals, trimmed] });
    setGoalInput("");
  };

  const handleAddPain = () => {
    const trimmed = painInput.trim();
    if (!trimmed) return;
    updatePersona({ painPoints: [...persona.painPoints, trimmed] });
    setPainInput("");
  };

  const togglePersonaChannel = (channel: string) => {
    const exists = persona.preferredChannels.includes(channel);
    updatePersona({
      preferredChannels: exists
        ? persona.preferredChannels.filter((c) => c !== channel)
        : [...persona.preferredChannels, channel],
    });
  };
  const [archetypeUnlocked, setArchetypeUnlocked] = useState(
    !activeBrand.archetypeId
  );
  const [pendingArchetypeId, setPendingArchetypeId] =
    useState<ArchetypeId | null>(activeBrand.archetypeId);

  const [isGenerating, setIsGenerating] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const [editingPillarId, setEditingPillarId] = useState<string | null>(null);
  const [draftPillar, setDraftPillar] = useState<VoicePillar | null>(null);
  const [addPillarOpen, setAddPillarOpen] = useState(false);
  const [newPillarForm, setNewPillarForm] = useState({
    title: "",
    description: "",
    onBrandExample: "",
    offBrandExample: "",
  });
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [copiedCardId, setCopiedCardId] = useState<string | null>(null);

  useEffect(() => {
    if (!addPillarOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAddPillarOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [addPillarOpen]);

  const activeArchetype = BRAND_ARCHETYPES.find(
    (a) => a.id === activeBrand.archetypeId
  );

  const resolvedPreviewLang: CopyLanguage =
    activeBrand.primaryLanguage === "both"
      ? previewLang
      : activeBrand.primaryLanguage;

  const previewCards = useMemo(
    () =>
      generateInstantVoicePreview(
        activeBrand.name,
        activeBrand.voiceDimensions,
        resolvedPreviewLang
      ),
    [
      activeBrand.name,
      activeBrand.voiceDimensions,
      resolvedPreviewLang,
    ]
  );

  const showNotice = (message: string) => {
    setSavedNotice(message);
    setTimeout(() => setSavedNotice(null), 2200);
  };

  const handleUnlockArchetype = () => {
    setPendingArchetypeId(activeBrand.archetypeId);
    setArchetypeUnlocked(true);
  };

  const handleConfirmArchetype = () => {
    if (!pendingArchetypeId) {
      setArchetypeUnlocked(false);
      return;
    }
    const preset = BRAND_ARCHETYPES.find((a) => a.id === pendingArchetypeId);
    if (!preset) return;
    updateActiveBrand({
      archetypeId: pendingArchetypeId,
      voiceDimensions: { ...preset.dimensions },
    });
    setArchetypeUnlocked(false);
    showNotice(`Archetype locked to ${preset.name}.`);
  };

  const handleSliderChange = (key: keyof VoiceDimensions, value: number) => {
    updateActiveBrand({
      voiceDimensions: {
        ...activeBrand.voiceDimensions,
        [key]: value,
      },
    });
  };

  const handleCopyPreviewCard = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCardId(id);
      setTimeout(() => setCopiedCardId(null), 1600);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleGeneratePillars = async () => {
    if (!canAddVoicePillar) {
      openUpgradeModal(isGuest ? "guest_limit" : "pillar_limit");
      return;
    }

    if (!activeBrand.name.trim() || !activeBrand.description.trim()) {
      setApiError(t.brandDna.fillProfileFirst);
      return;
    }

    setIsGenerating(true);
    setApiError(null);

    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (geminiApiKey) {
        headers["x-gemini-api-key"] = geminiApiKey;
      }

      const maxPillars = isPro ? 3 : 1;

      const res = await fetch("/api/gemini/brand-pillars", {
        method: "POST",
        headers,
        body: JSON.stringify({ brand: activeBrand, maxPillars }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Gagal menghasilkan Brand Pillars.");
      }

      if (Array.isArray(data.pillars) && data.pillars.length > 0) {
        const nextPillars = isPro
          ? data.pillars
          : data.pillars.slice(0, 1);
        updateActiveBrand({ voicePillars: nextPillars });
        setActiveTab("pillars");
        showNotice(
          uiLanguage === "id"
            ? `${nextPillars.length} pilar suara baru berhasil dibuat.`
            : `${nextPillars.length} tailored voice pillar${nextPillars.length > 1 ? "s" : ""} generated.`
        );
      }
    } catch (err) {
      setApiError(
        err instanceof Error ? err.message : "Terjadi kesalahan saat memanggil AI."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleOpenAddPillar = () => {
    if (!canAddVoicePillar) {
      openUpgradeModal(isGuest ? "guest_limit" : "pillar_limit");
      return;
    }
    setNewPillarForm({
      title: "",
      description: "",
      onBrandExample: "",
      offBrandExample: "",
    });
    setAddPillarOpen(true);
  };

  const handleSubmitNewPillar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canAddVoicePillar) {
      setAddPillarOpen(false);
      openUpgradeModal(isGuest ? "guest_limit" : "pillar_limit");
      return;
    }
    if (!newPillarForm.title.trim()) return;
    const newPillar: VoicePillar = {
      id: `pillar-${Date.now()}`,
      title: newPillarForm.title.trim(),
      description: newPillarForm.description.trim(),
      onBrandExample: newPillarForm.onBrandExample.trim(),
      offBrandExample: newPillarForm.offBrandExample.trim(),
    };
    updateActiveBrand({
      voicePillars: [...activeBrand.voicePillars, newPillar],
    });
    setAddPillarOpen(false);
    showNotice(
      uiLanguage === "id" ? "Pilar suara ditambahkan." : "New voice pillar added."
    );
  };

  const handleDeletePillar = (id: string) => {
    updateActiveBrand({
      voicePillars: activeBrand.voicePillars.filter((p) => p.id !== id),
    });
    if (editingPillarId === id) {
      setEditingPillarId(null);
      setDraftPillar(null);
    }
    showNotice(
      uiLanguage === "id" ? "Pilar suara dihapus." : "Voice pillar deleted."
    );
  };

  const startEditingPillar = (pillar: VoicePillar) => {
    setEditingPillarId(pillar.id);
    setDraftPillar({ ...pillar });
  };

  const saveEditingPillar = () => {
    if (!draftPillar) return;
    const updated = activeBrand.voicePillars.map((p) =>
      p.id === draftPillar.id ? draftPillar : p
    );
    updateActiveBrand({ voicePillars: updated });
    setEditingPillarId(null);
    setDraftPillar(null);
    showNotice("Perubahan disimpan.");
  };

  return (
    <div className="space-y-6">
      {/* Clean Header with 3-Tab Navigation Below Title & Description */}
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-ink">
              {t.brandDna.title}
            </h1>
            <p className="mt-1 text-sm text-muted">
              {t.brandDna.subtitle(displayBrandName)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setImportModalOpen(true)}
            className="inline-flex h-9 shrink-0 items-center gap-2 rounded-lg border border-rail-border bg-rail-soft px-3.5 text-xs font-semibold text-rail-ink transition hover:bg-rail-border/40"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            {uiLanguage === "id"
              ? "Impor panduan (PDF / teks)"
              : "Import guideline (PDF / text)"}
          </button>
        </div>

        <div
          className="inline-flex flex-wrap rounded-xl bg-segment p-1"
          role="tablist"
          aria-label="Brand DNA sections"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "profile"}
            onClick={() => setActiveTab("profile")}
            className={`min-h-[36px] rounded-lg px-4 py-1.5 text-[13px] font-medium transition ${
              activeTab === "profile"
                ? "bg-white text-ink shadow-sm"
                : "text-muted hover:text-ink"
            }`}
          >
            {t.brandDna.tabProfile}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "voice"}
            onClick={() => setActiveTab("voice")}
            className={`min-h-[36px] rounded-lg px-4 py-1.5 text-[13px] font-medium transition ${
              activeTab === "voice"
                ? "bg-white text-ink shadow-sm"
                : "text-muted hover:text-ink"
            }`}
          >
            {t.brandDna.tabVoice}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "pillars"}
            onClick={() => setActiveTab("pillars")}
            className={`inline-flex min-h-[36px] items-center gap-2 rounded-lg px-4 py-1.5 text-[13px] font-medium transition ${
              activeTab === "pillars"
                ? "bg-white text-ink shadow-sm"
                : "text-muted hover:text-ink"
            }`}
          >
            {t.brandDna.tabPillars}
            <span className="font-mono text-xs text-muted">
              {activeBrand.voicePillars.length}
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "persona"}
            onClick={() => setActiveTab("persona")}
            className={`min-h-[36px] rounded-lg px-4 py-1.5 text-[13px] font-medium transition ${
              activeTab === "persona"
                ? "bg-white text-ink shadow-sm"
                : "text-muted hover:text-ink"
            }`}
          >
            {t.brandDna.tabPersona}
          </button>
        </div>
      </div>

      {savedNotice && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900"
        >
          <Check className="h-4 w-4" aria-hidden="true" />
          {savedNotice}
        </div>
      )}

      {/* TAB 1: VOICE & LIVE PREVIEW (Calm, Uncrowded 2-Column Workbench) */}
      {activeTab === "voice" && (
        <div role="tabpanel" className="grid gap-8 lg:grid-cols-12">
          {/* Left Column: Locked Archetype + Clean Sliders */}
          <div className="space-y-6 lg:col-span-6">
            {/* Archetype Lock Card */}
            <div className="rounded-xl border border-hairline bg-white p-6 shadow-[0_1px_2px_rgba(24,24,27,0.03)]">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-[15px] font-semibold text-ink">
                      {t.brandDna.archetypeTitle}
                    </h2>
                    {!archetypeUnlocked && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-subtle px-2.5 py-0.5 text-[11px] font-medium text-muted">
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        {t.brandDna.locked}
                      </span>
                    )}
                  </div>
                  {!archetypeUnlocked && activeArchetype && (
                    <div className="mt-2.5 space-y-2">
                      <div className="text-[15px] font-semibold text-rail-ink">
                        {uiLanguage === "id"
                          ? activeArchetype.nameId
                          : activeArchetype.name}
                      </div>
                      <p className="text-[13.5px] leading-relaxed text-muted">
                        {uiLanguage === "id"
                          ? activeArchetype.subtitleId
                          : activeArchetype.subtitleEn}
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {(uiLanguage === "id"
                          ? activeArchetype.facetsId
                          : activeArchetype.facetsEn
                        ).map((facet) => (
                          <span
                            key={facet}
                            className="rounded-full bg-subtle px-2.5 py-0.5 text-[11px] font-medium text-ink"
                          >
                            {facet}
                          </span>
                        ))}
                      </div>
                      <p className="text-[11px] text-muted">
                        {t.brandDna.archetypeFramework}
                      </p>
                    </div>
                  )}
                  {!archetypeUnlocked && !activeArchetype && (
                    <p className="mt-2 text-[13.5px] text-muted">
                      Custom voice calibration active.
                    </p>
                  )}
                </div>

                {!archetypeUnlocked && (
                  <button
                    type="button"
                    onClick={handleUnlockArchetype}
                    className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-hairline bg-white px-3 text-xs font-medium text-ink transition hover:bg-subtle"
                  >
                    <LockOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.brandDna.change}
                  </button>
                )}
              </div>

              {archetypeUnlocked && (
                <div className="mt-4 space-y-4">
                  <p className="text-xs text-muted">
                    {t.brandDna.archetypeHelp}
                  </p>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {BRAND_ARCHETYPES.map((preset) => {
                      const selected = pendingArchetypeId === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => setPendingArchetypeId(preset.id)}
                          className={`rounded-xl border p-3.5 text-left transition ${
                            selected
                              ? "border-rail bg-rail-soft"
                              : "border-hairline bg-canvas/50 hover:border-control hover:bg-white"
                          }`}
                        >
                          <div className="text-[13.5px] font-semibold text-ink">
                            {uiLanguage === "id" ? preset.nameId : preset.name}
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-muted">
                            {uiLanguage === "id"
                              ? preset.subtitleId
                              : preset.subtitleEn}
                          </p>
                          <div className="mt-2 flex flex-wrap gap-1">
                            {(uiLanguage === "id"
                              ? preset.facetsId
                              : preset.facetsEn
                            ).map((facet) => (
                              <span
                                key={facet}
                                className="rounded-full bg-white/80 px-2 py-0.5 text-[10.5px] font-medium text-muted ring-1 ring-hairline"
                              >
                                {facet}
                              </span>
                            ))}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setPendingArchetypeId(activeBrand.archetypeId);
                        setArchetypeUnlocked(false);
                      }}
                      className="h-9 rounded-lg border border-hairline bg-white px-3.5 text-xs font-medium text-muted hover:text-ink"
                    >
                      {t.nav.cancel}
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmArchetype}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-rail px-4 text-xs font-medium text-white hover:bg-rail-hover"
                    >
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.brandDna.lockArchetype}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Clean, Spacious NN/g Voice Sliders */}
            <div className="rounded-xl border border-hairline bg-white p-6 shadow-[0_1px_2px_rgba(24,24,27,0.03)]">
              <div className="mb-5">
                <h2 className="text-[15px] font-semibold text-ink">
                  {t.brandDna.slidersTitle}
                </h2>
                <p className="mt-0.5 text-xs text-muted">
                  {t.brandDna.slidersSub}
                </p>
                <p className="mt-1 text-[11px] font-medium text-rail-ink">
                  {t.brandDna.slidersFramework}
                </p>
              </div>

              <div className="space-y-6">
                {VOICE_SLIDERS.map((slider) => {
                  const value = activeBrand.voiceDimensions[slider.key];
                  const inputId = `voice-slider-${slider.key}`;
                  const leftLabel =
                    uiLanguage === "id"
                      ? slider.leftLabelId
                      : slider.leftLabelEn;
                  const rightLabel =
                    uiLanguage === "id"
                      ? slider.rightLabelId
                      : slider.rightLabelEn;
                  return (
                    <div key={slider.key} className="space-y-2.5">
                      <div className="flex items-center justify-between text-sm">
                        <label htmlFor={inputId} className="font-medium text-ink">
                          {leftLabel}{" "}
                          <span className="text-muted" aria-hidden="true">
                            ↔
                          </span>{" "}
                          {rightLabel}
                        </label>
                        <span className="font-mono text-xs font-semibold text-rail-ink">
                          {value} / 5
                        </span>
                      </div>

                      <input
                        id={inputId}
                        type="range"
                        min={1}
                        max={5}
                        step={1}
                        value={value}
                        onChange={(e) =>
                          handleSliderChange(slider.key, Number(e.target.value))
                        }
                        className="brand-slider"
                      />

                      <div className="flex items-center justify-between text-xs text-muted">
                        <span>{leftLabel}</span>
                        <span>{rightLabel}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Clean, Airy Instant Live Preview */}
          <div className="space-y-4 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-[15px] font-semibold text-ink">
                  {t.brandDna.livePreviewTitle}
                </h2>
                <p className="text-xs text-muted">
                  {t.brandDna.livePreviewSub}
                </p>
              </div>
              {activeBrand.primaryLanguage === "both" && (
                <div
                  role="group"
                  aria-label="Preview copy language"
                  className="inline-flex rounded-lg bg-segment p-0.5"
                >
                  <button
                    type="button"
                    onClick={() => setPreviewLang("id")}
                    aria-pressed={previewLang === "id"}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                      previewLang === "id"
                        ? "bg-white text-ink shadow-sm"
                        : "text-muted hover:text-ink"
                    }`}
                  >
                    ID
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewLang("en")}
                    aria-pressed={previewLang === "en"}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                      previewLang === "en"
                        ? "bg-white text-ink shadow-sm"
                        : "text-muted hover:text-ink"
                    }`}
                  >
                    EN
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-4">
              {previewCards.map((card) => {
                const isCopied = copiedCardId === card.id;
                return (
                  <article
                    key={card.id}
                    className="rounded-xl border border-hairline bg-white p-5 shadow-[0_1px_2px_rgba(24,24,27,0.03)]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-muted">
                        {card.category}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyPreviewCard(
                            card.id,
                            `${card.headline}\n${card.body}`
                          )
                        }
                        aria-label={`Copy ${card.category} sample`}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-muted transition hover:bg-subtle hover:text-ink"
                      >
                        {isCopied ? (
                          <>
                            <Check
                              className="h-3.5 w-3.5 text-emerald-700"
                              aria-hidden="true"
                            />
                            {t.brandDna.copied}
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            {t.brandDna.copy}
                          </>
                        )}
                      </button>
                    </div>
                    <h3 className="mt-2.5 text-[15px] font-semibold leading-snug text-ink">
                      {card.headline}
                    </h3>
                    <p className="mt-1.5 text-[14px] leading-relaxed text-muted">
                      {card.body}
                    </p>
                  </article>
                );
              })}
            </div>

            <div className="flex justify-end pt-2">
              <Link
                href={isGuest ? "/studio" : "/glossary"}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-[13px] font-medium text-rail-ink transition hover:bg-rail-soft"
              >
                {isGuest ? t.brandDna.nextStudio : t.brandDna.nextGlossary}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: VOICE PILLARS (Dedicated Full-Width View) */}
      {activeTab === "pillars" && (
        <div role="tabpanel" className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-hairline bg-white p-5">
            <div>
              <h2 className="text-[15px] font-semibold text-ink">
                {t.brandDna.pillarsHeader}
              </h2>
              <p className="mt-0.5 text-xs text-muted">
                {t.brandDna.pillarsSub(displayBrandName)}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleOpenAddPillar}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-hairline bg-white px-3.5 text-[13px] font-medium text-ink transition hover:bg-subtle"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                {t.brandDna.addPillar}
              </button>
              <button
                type="button"
                onClick={handleGeneratePillars}
                disabled={isGenerating}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-rail px-4 text-[13px] font-medium text-white transition hover:bg-rail-hover disabled:opacity-60"
              >
                {isGenerating ? (
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <Wand2 className="h-4 w-4" aria-hidden="true" />
                )}
                {isGenerating
                  ? t.brandDna.generating
                  : t.brandDna.generateGemini}
              </button>
            </div>
          </div>

          {apiError && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-900"
            >
              <p className="font-medium">{apiError}</p>
            </div>
          )}

          {activeBrand.voicePillars.length === 0 ? (
            <div className="rounded-xl border border-dashed border-control bg-white p-12 text-center">
              <p className="text-sm font-semibold text-ink">
                {t.brandDna.emptyPillarsTitle}
              </p>
              <p className="mt-1 text-xs text-muted">
                {t.brandDna.emptyPillarsDesc}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {activeBrand.voicePillars.map((pillar) => {
                const isEditing = editingPillarId === pillar.id;
                return (
                  <div
                    key={pillar.id}
                    className="rounded-xl border border-hairline bg-white p-6 shadow-[0_1px_2px_rgba(24,24,27,0.03)]"
                  >
                    {isEditing && draftPillar ? (
                      <div className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor={`pillar-title-${pillar.id}`}
                              className="mb-1 block text-xs font-medium text-muted"
                            >
                              Pillar title
                            </label>
                            <input
                              id={`pillar-title-${pillar.id}`}
                              type="text"
                              value={draftPillar.title}
                              onChange={(e) =>
                                setDraftPillar({
                                  ...draftPillar,
                                  title: e.target.value,
                                })
                              }
                              className="h-10 w-full rounded-lg border border-control px-3 text-sm font-semibold text-ink focus:border-rail"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor={`pillar-desc-${pillar.id}`}
                              className="mb-1 block text-xs font-medium text-muted"
                            >
                              Description
                            </label>
                            <input
                              id={`pillar-desc-${pillar.id}`}
                              type="text"
                              value={draftPillar.description}
                              onChange={(e) =>
                                setDraftPillar({
                                  ...draftPillar,
                                  description: e.target.value,
                                })
                              }
                              className="h-10 w-full rounded-lg border border-control px-3 text-sm text-ink focus:border-rail"
                            />
                          </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor={`pillar-on-${pillar.id}`}
                              className="mb-1 block text-xs font-semibold text-emerald-800"
                            >
                              On-Brand (Do)
                            </label>
                            <textarea
                              id={`pillar-on-${pillar.id}`}
                              rows={3}
                              value={draftPillar.onBrandExample}
                              onChange={(e) =>
                                setDraftPillar({
                                  ...draftPillar,
                                  onBrandExample: e.target.value,
                                })
                              }
                              className="w-full rounded-lg border border-emerald-300 bg-emerald-50/40 px-3 py-2 text-sm text-ink focus:border-emerald-700"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor={`pillar-off-${pillar.id}`}
                              className="mb-1 block text-xs font-semibold text-red-800"
                            >
                              Off-Brand (Don&apos;t)
                            </label>
                            <textarea
                              id={`pillar-off-${pillar.id}`}
                              rows={3}
                              value={draftPillar.offBrandExample}
                              onChange={(e) =>
                                setDraftPillar({
                                  ...draftPillar,
                                  offBrandExample: e.target.value,
                                })
                              }
                              className="w-full rounded-lg border border-red-300 bg-red-50/40 px-3 py-2 text-sm text-ink focus:border-red-700"
                            />
                          </div>
                        </div>

                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingPillarId(null);
                              setDraftPillar(null);
                            }}
                            className="h-9 rounded-lg border border-hairline px-3.5 text-xs font-medium text-ink hover:bg-subtle"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={saveEditingPillar}
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-rail px-4 text-xs font-medium text-white hover:bg-rail-hover"
                          >
                            <Save className="h-3.5 w-3.5" aria-hidden="true" />
                            Save
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h3 className="text-base font-semibold text-ink">
                              {pillar.title}
                            </h3>
                            <p className="mt-1 text-sm text-muted">
                              {pillar.description}
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              onClick={() => startEditingPillar(pillar)}
                              aria-label={`Edit ${pillar.title}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-subtle hover:text-ink"
                            >
                              <Edit3 className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setPendingDeletePillar({
                                  id: pillar.id,
                                  title: pillar.title,
                                })
                              }
                              aria-label={`Delete ${pillar.title}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-red-50 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <div className="rounded-xl bg-emerald-50/50 p-4">
                            <div className="text-xs font-semibold text-emerald-800">
                              Do (On-Brand)
                            </div>
                            <p className="mt-1.5 text-sm leading-relaxed text-ink">
                              &ldquo;{pillar.onBrandExample}&rdquo;
                            </p>
                          </div>
                          <div className="rounded-xl bg-red-50/50 p-4">
                            <div className="text-xs font-semibold text-red-800">
                              Don&apos;t (Off-Brand)
                            </div>
                            <p className="mt-1.5 text-sm leading-relaxed text-muted">
                              &ldquo;{pillar.offBrandExample}&rdquo;
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: USER PERSONA BUILDER */}
      {activeTab === "persona" && (
        <div
          role="tabpanel"
          className="max-w-4xl space-y-6 rounded-xl border border-hairline bg-white p-6 shadow-[0_1px_2px_rgba(24,24,27,0.03)]"
        >
          <div>
            <h2 className="text-[15px] font-semibold text-ink">
              {t.persona.sectionTitle}
            </h2>
            <p className="mt-0.5 text-xs text-muted">{t.persona.sectionSub}</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="persona-name-input"
                className="mb-1.5 block text-xs font-medium text-muted"
              >
                {t.persona.nameLabel}
              </label>
              <input
                id="persona-name-input"
                type="text"
                value={persona.personaName}
                onChange={(e) => updatePersona({ personaName: e.target.value })}
                placeholder={t.persona.namePlaceholder}
                className="h-10 w-full rounded-lg border border-control bg-white px-3.5 text-sm text-ink focus:border-rail"
              />
            </div>

            <div>
              <label
                htmlFor="persona-role-input"
                className="mb-1.5 block text-xs font-medium text-muted"
              >
                {t.persona.roleLabel}
              </label>
              <input
                id="persona-role-input"
                type="text"
                value={persona.roleOrSegment}
                onChange={(e) =>
                  updatePersona({ roleOrSegment: e.target.value })
                }
                placeholder={t.persona.rolePlaceholder}
                className="h-10 w-full rounded-lg border border-control bg-white px-3.5 text-sm text-ink focus:border-rail"
              />
            </div>

            <div>
              <label
                htmlFor="persona-age-input"
                className="mb-1.5 block text-xs font-medium text-muted"
              >
                {t.persona.ageLabel}
              </label>
              <input
                id="persona-age-input"
                type="text"
                value={persona.ageRange}
                onChange={(e) => updatePersona({ ageRange: e.target.value })}
                placeholder={t.persona.agePlaceholder}
                className="h-10 w-full rounded-lg border border-control bg-white px-3.5 text-sm text-ink focus:border-rail"
              />
            </div>

            <div>
              <label
                htmlFor="persona-location-input"
                className="mb-1.5 block text-xs font-medium text-muted"
              >
                {t.persona.locationLabel}
              </label>
              <input
                id="persona-location-input"
                type="text"
                value={persona.location}
                onChange={(e) => updatePersona({ location: e.target.value })}
                placeholder={t.persona.locationPlaceholder}
                className="h-10 w-full rounded-lg border border-control bg-white px-3.5 text-sm text-ink focus:border-rail"
              />
            </div>
          </div>

          <div className="grid gap-6 border-t border-hairline pt-5 md:grid-cols-2">
            {/* Goals Builder */}
            <div className="space-y-3">
              <label
                htmlFor="persona-goal-add"
                className="block text-xs font-semibold text-ink"
              >
                {t.persona.goalsLabel}
              </label>
              <div className="flex gap-2">
                <input
                  id="persona-goal-add"
                  type="text"
                  value={goalInput}
                  onChange={(e) => setGoalInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddGoal();
                    }
                  }}
                  placeholder={t.persona.goalsPlaceholder}
                  className="h-9 flex-1 rounded-lg border border-control bg-white px-3 text-xs text-ink focus:border-rail"
                />
                <button
                  type="button"
                  onClick={handleAddGoal}
                  className="h-9 rounded-lg bg-rail px-3 text-xs font-semibold text-white hover:bg-rail-hover"
                >
                  {t.persona.addBtn}
                </button>
              </div>
              <ul className="space-y-1.5">
                {persona.goals.map((goal, idx) => (
                  <li
                    key={`${goal}-${idx}`}
                    className="flex items-start justify-between gap-2 rounded-lg border border-hairline bg-canvas px-3 py-2 text-xs text-ink"
                  >
                    <span className="leading-relaxed">{goal}</span>
                    <button
                      type="button"
                      onClick={() =>
                        updatePersona({
                          goals: persona.goals.filter((_, i) => i !== idx),
                        })
                      }
                      aria-label="Remove goal"
                      className="shrink-0 text-muted hover:text-red-700"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Pain Points Builder */}
            <div className="space-y-3">
              <label
                htmlFor="persona-pain-add"
                className="block text-xs font-semibold text-ink"
              >
                {t.persona.painPointsLabel}
              </label>
              <div className="flex gap-2">
                <input
                  id="persona-pain-add"
                  type="text"
                  value={painInput}
                  onChange={(e) => setPainInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddPain();
                    }
                  }}
                  placeholder={t.persona.painPointsPlaceholder}
                  className="h-9 flex-1 rounded-lg border border-control bg-white px-3 text-xs text-ink focus:border-rail"
                />
                <button
                  type="button"
                  onClick={handleAddPain}
                  className="h-9 rounded-lg bg-rail px-3 text-xs font-semibold text-white hover:bg-rail-hover"
                >
                  {t.persona.addBtn}
                </button>
              </div>
              <ul className="space-y-1.5">
                {persona.painPoints.map((pain, idx) => (
                  <li
                    key={`${pain}-${idx}`}
                    className="flex items-start justify-between gap-2 rounded-lg border border-hairline bg-canvas px-3 py-2 text-xs text-ink"
                  >
                    <span className="leading-relaxed">{pain}</span>
                    <button
                      type="button"
                      onClick={() =>
                        updatePersona({
                          painPoints: persona.painPoints.filter(
                            (_, i) => i !== idx
                          ),
                        })
                      }
                      aria-label="Remove pain point"
                      className="shrink-0 text-muted hover:text-red-700"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="space-y-2 border-t border-hairline pt-5">
            <div className="text-xs font-semibold text-ink">
              {t.persona.channelsLabel}
            </div>
            <div className="flex flex-wrap gap-2">
              {PERSONA_CHANNELS.map((ch) => {
                const selected = persona.preferredChannels.includes(ch);
                return (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => togglePersonaChannel(ch)}
                    aria-pressed={selected}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                      selected
                        ? "bg-rail text-white"
                        : "bg-subtle text-muted hover:bg-segment hover:text-ink"
                    }`}
                  >
                    {ch}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="persona-triggers-input"
              className="mb-1.5 block text-xs font-semibold text-ink"
            >
              {t.persona.triggersLabel}
            </label>
            <textarea
              id="persona-triggers-input"
              rows={3}
              value={persona.decisionTriggers}
              onChange={(e) =>
                updatePersona({ decisionTriggers: e.target.value })
              }
              placeholder={t.persona.triggersPlaceholder}
              className="w-full rounded-lg border border-control bg-white px-3.5 py-2.5 text-sm leading-relaxed text-ink focus:border-rail"
            />
          </div>
        </div>
      )}

      {/* TAB 4: BRAND PROFILE (Dedicated Calm Settings Form) */}
      {activeTab === "profile" && (
        <div
          role="tabpanel"
          className="max-w-3xl rounded-xl border border-hairline bg-white p-6 shadow-[0_1px_2px_rgba(24,24,27,0.03)]"
        >
          <div className="mb-5">
            <h2 className="text-[15px] font-semibold text-ink">
              {t.brandDna.profileTitle}
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              {t.brandDna.profileSub}
            </p>
          </div>

          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label
                  htmlFor="brand-name-input"
                  className="mb-1.5 block text-xs font-medium text-muted"
                >
                  {t.brandDna.brandName}
                </label>
                <input
                  id="brand-name-input"
                  type="text"
                  value={activeBrand.name}
                  onChange={(e) => updateActiveBrand({ name: e.target.value })}
                  placeholder={t.brandDna.brandNamePlaceholder}
                  className="h-10 w-full rounded-lg border border-control bg-white px-3.5 text-sm text-ink placeholder:text-muted focus:border-rail"
                />
              </div>

              <div>
                <label
                  htmlFor="brand-lang-select"
                  className="mb-1.5 block text-xs font-medium text-muted"
                >
                  {t.brandDna.outputLanguage}
                </label>
                <LanguageSelect
                  id="brand-lang-select"
                  value={activeBrand.primaryLanguage}
                  onChange={(val) =>
                    updateActiveBrand({ primaryLanguage: val })
                  }
                  menuHeader={t.brandDna.outputLanguage}
                  options={[
                    { value: "id", label: t.brandDna.langIndonesian },
                    { value: "en", label: t.brandDna.langEnglish },
                    { value: "both", label: t.brandDna.langBoth },
                  ]}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="brand-desc-input"
                className="mb-1.5 block text-xs font-medium text-muted"
              >
                {t.brandDna.businessDesc}
              </label>
              <textarea
                id="brand-desc-input"
                rows={4}
                value={activeBrand.description}
                onChange={(e) =>
                  updateActiveBrand({ description: e.target.value })
                }
                placeholder={t.brandDna.businessDescPlaceholder}
                className="w-full rounded-lg border border-control bg-white px-3.5 py-2.5 text-sm leading-relaxed text-ink placeholder:text-muted focus:border-rail"
              />
            </div>

            <div>
              <label
                htmlFor="brand-audience-input"
                className="mb-1.5 block text-xs font-medium text-muted"
              >
                {t.brandDna.targetAudience}
              </label>
              <input
                id="brand-audience-input"
                type="text"
                value={activeBrand.targetAudience}
                onChange={(e) =>
                  updateActiveBrand({ targetAudience: e.target.value })
                }
                placeholder={t.brandDna.targetAudiencePlaceholder}
                className="h-10 w-full rounded-lg border border-control bg-white px-3.5 text-sm text-ink placeholder:text-muted focus:border-rail"
              />
            </div>

            <div className="flex justify-end border-t border-hairline pt-4">
              <button
                type="button"
                onClick={() => setActiveTab("voice")}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-rail px-4 text-xs font-semibold text-white transition hover:bg-rail-hover"
              >
                {t.brandDna.nextVoicePreview}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Pillar Modal */}
      {addPillarOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-pillar-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAddPillarOpen(false);
          }}
        >
          <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-hairline bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-hairline px-6 py-4">
              <div>
                <h2
                  id="add-pillar-modal-title"
                  className="text-base font-semibold text-ink"
                >
                  {t.modals.addPillar.title}
                </h2>
                <p className="text-xs text-muted">
                  {t.modals.addPillar.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAddPillarOpen(false)}
                aria-label={t.modals.close}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-subtle hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmitNewPillar} className="space-y-4 p-6">
              <div>
                <label
                  htmlFor="new-pillar-title"
                  className="mb-1.5 block text-xs font-medium text-muted"
                >
                  {t.modals.addPillar.titleLabel}
                </label>
                <input
                  id="new-pillar-title"
                  type="text"
                  required
                  value={newPillarForm.title}
                  onChange={(e) =>
                    setNewPillarForm({ ...newPillarForm, title: e.target.value })
                  }
                  placeholder={t.modals.addPillar.titlePlaceholder}
                  className="h-10 w-full rounded-lg border border-control bg-white px-3.5 text-sm text-ink focus:border-rail"
                />
              </div>

              <div>
                <label
                  htmlFor="new-pillar-desc"
                  className="mb-1.5 block text-xs font-medium text-muted"
                >
                  {t.modals.addPillar.descLabel}
                </label>
                <input
                  id="new-pillar-desc"
                  type="text"
                  value={newPillarForm.description}
                  onChange={(e) =>
                    setNewPillarForm({
                      ...newPillarForm,
                      description: e.target.value,
                    })
                  }
                  placeholder={t.modals.addPillar.descPlaceholder}
                  className="h-10 w-full rounded-lg border border-control bg-white px-3.5 text-sm text-ink focus:border-rail"
                />
              </div>

              <div>
                <label
                  htmlFor="new-pillar-on"
                  className="mb-1.5 block text-xs font-semibold text-emerald-800"
                >
                  {t.modals.addPillar.onBrandLabel}
                </label>
                <textarea
                  id="new-pillar-on"
                  rows={2}
                  value={newPillarForm.onBrandExample}
                  onChange={(e) =>
                    setNewPillarForm({
                      ...newPillarForm,
                      onBrandExample: e.target.value,
                    })
                  }
                  placeholder={t.modals.addPillar.onBrandPlaceholder}
                  className="w-full rounded-lg border border-emerald-300 bg-emerald-50/40 px-3.5 py-2 text-sm text-ink focus:border-emerald-700"
                />
              </div>

              <div>
                <label
                  htmlFor="new-pillar-off"
                  className="mb-1.5 block text-xs font-semibold text-red-800"
                >
                  {t.modals.addPillar.offBrandLabel}
                </label>
                <textarea
                  id="new-pillar-off"
                  rows={2}
                  value={newPillarForm.offBrandExample}
                  onChange={(e) =>
                    setNewPillarForm({
                      ...newPillarForm,
                      offBrandExample: e.target.value,
                    })
                  }
                  placeholder={t.modals.addPillar.offBrandPlaceholder}
                  className="w-full rounded-lg border border-red-300 bg-red-50/40 px-3.5 py-2 text-sm text-ink focus:border-red-700"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddPillarOpen(false)}
                  className="h-9 rounded-lg border border-hairline bg-white px-4 text-xs font-medium text-ink hover:bg-subtle"
                >
                  {t.modals.cancel}
                </button>
                <button
                  type="submit"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-rail px-4 text-xs font-medium text-white hover:bg-rail-hover"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  {t.modals.addPillar.saveBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={pendingDeletePillar !== null}
        title={
          uiLanguage === "id" ? "Hapus pilar suara?" : "Delete voice pillar?"
        }
        description={
          pendingDeletePillar
            ? uiLanguage === "id"
              ? `Pilar "${pendingDeletePillar.title}" dan contoh Do/Don't di dalamnya akan dihapus permanen.`
              : `"${pendingDeletePillar.title}" and its Do/Don't examples will be permanently removed.`
            : ""
        }
        confirmLabel={uiLanguage === "id" ? "Hapus" : "Delete"}
        cancelLabel={t.modals.cancel}
        onConfirm={() => {
          if (pendingDeletePillar) {
            handleDeletePillar(pendingDeletePillar.id);
          }
          setPendingDeletePillar(null);
        }}
        onCancel={() => setPendingDeletePillar(null)}
      />

      <ImportGuidelinesModal
        open={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        onApplied={(msg) => showNotice(msg)}
      />
    </div>
  );
}
