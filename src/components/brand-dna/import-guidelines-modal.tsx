"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  FileText,
  Loader2,
  ShieldCheck,
  Upload,
  Wand2,
  X,
} from "lucide-react";
import type { ImportedBrandGuidelines } from "@/app/api/gemini/import-guidelines/route";
import { useBrandRail } from "@/context/brandrail-context";
import { BRAND_ARCHETYPES } from "@/lib/voice-matrix";

interface ImportGuidelinesModalProps {
  open: boolean;
  onClose: () => void;
  onApplied?: (summary: string) => void;
}

export function ImportGuidelinesModal({
  open,
  onClose,
  onApplied,
}: ImportGuidelinesModalProps) {
  const {
    applyImportedGuidelines,
    geminiApiKey,
    isGuest,
    isPro,
    uiLanguage,
    t,
  } = useBrandRail();

  const isId = uiLanguage === "id";
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [pastedText, setPastedText] = useState("");
  const [isExtracting, setIsExtracting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [extracted, setExtracted] = useState<ImportedBrandGuidelines | null>(
    null
  );

  const [applyIdentity, setApplyIdentity] = useState(true);
  const [applyPersona, setApplyPersona] = useState(true);
  const [applyPillars, setApplyPillars] = useState(true);
  const [applyGlossary, setApplyGlossary] = useState(!isGuest);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    setApplyGlossary(!isGuest);
  }, [isGuest]);

  if (!open) return null;

  const handleReset = () => {
    setSelectedFile(null);
    setPastedText("");
    setExtracted(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleExtract = async () => {
    if (!selectedFile && !pastedText.trim()) return;
    setIsExtracting(true);
    setError(null);

    try {
      const formData = new FormData();
      if (selectedFile) {
        formData.append("file", selectedFile);
      }
      if (pastedText.trim()) {
        formData.append("pastedText", pastedText.trim());
      }
      formData.append("uiLanguage", uiLanguage);

      const headers: Record<string, string> = {};
      if (geminiApiKey) {
        headers["x-gemini-api-key"] = geminiApiKey;
      }

      const res = await fetch("/api/gemini/import-guidelines", {
        method: "POST",
        headers,
        body: formData,
      });

      const data = (await res.json()) as {
        imported?: ImportedBrandGuidelines;
        error?: string;
      };

      if (!res.ok || !data.imported) {
        setError(
          data.error ||
            (isId
              ? "Gagal mengekstrak panduan brand. Coba lagi."
              : "Could not extract brand guidelines. Please try again.")
        );
        return;
      }

      setExtracted(data.imported);
    } catch {
      setError(
        isId
          ? "Koneksi gagal. Periksa internet Anda lalu coba lagi."
          : "Network error. Check your connection and try again."
      );
    } finally {
      setIsExtracting(false);
    }
  };

  const handleApply = () => {
    if (!extracted) return;
    applyImportedGuidelines(extracted, {
      includeIdentity: applyIdentity,
      includePersona: applyPersona,
      includePillars: applyPillars,
      includeGlossary: !isGuest && applyGlossary,
    });
    const doneMsg = isId
      ? "Brand DNA dan aturan berhasil diimpor ke workspace."
      : "Brand DNA and guardrails imported into your workspace.";
    handleReset();
    onApplied?.(doneMsg);
    onClose();
  };

  const archetypeLabel = extracted
    ? BRAND_ARCHETYPES.find((a) => a.id === extracted.archetypeId)?.name ??
      extracted.archetypeId
    : "";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-guidelines-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-hairline bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-hairline px-5 py-4 sm:px-6">
          <div>
            <h2
              id="import-guidelines-title"
              className="text-base font-semibold text-ink"
            >
              {isId
                ? "Impor panduan brand atau contoh copy"
                : "Import brand guideline or past posts"}
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              {isId
                ? "Unggah PDF/TXT/Markdown brand book atau tempel 2 sampai 5 caption yang sudah disetujui. BrandRail otomatis mengisi Brand DNA, persona, dan guardrail."
                : "Upload a PDF/TXT/Markdown brand book or paste 2 to 5 approved captions. BrandRail extracts Brand DNA, persona, and guardrails in seconds."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.modals.close}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-subtle hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
          {!extracted ? (
            <>
              {/* File drop/upload zone */}
              <div>
                <label
                  htmlFor="brand-guideline-file"
                  className="mb-1.5 block text-xs font-medium text-muted"
                >
                  {isId
                    ? "Unggah dokumen panduan brand (opsional)"
                    : "Upload brand guideline file (optional)"}
                </label>
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-control bg-subtle/50 px-4 py-6 text-center transition hover:border-rail hover:bg-rail-soft/30"
                >
                  <input
                    ref={fileInputRef}
                    id="brand-guideline-file"
                    type="file"
                    accept=".pdf,.txt,.md,application/pdf,text/plain,text/markdown"
                    className="sr-only"
                    onChange={(e) => {
                      const f = e.target.files?.[0] ?? null;
                      setSelectedFile(f);
                      setError(null);
                    }}
                  />
                  {selectedFile ? (
                    <div className="flex items-center gap-2.5 text-sm font-medium text-ink">
                      <FileText
                        className="h-5 w-5 text-rail"
                        aria-hidden="true"
                      />
                      <span className="max-w-xs truncate">
                        {selectedFile.name}
                      </span>
                      <span className="text-xs text-muted">
                        ({(selectedFile.size / 1024).toFixed(0)} KB)
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedFile(null);
                          if (fileInputRef.current)
                            fileInputRef.current.value = "";
                        }}
                        aria-label="Remove file"
                        className="rounded p-1 text-muted hover:bg-white hover:text-red-700"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white text-rail shadow-sm ring-1 ring-hairline">
                        <Upload className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <p className="mt-2.5 text-sm font-medium text-ink">
                        {isId
                          ? "Klik untuk pilih PDF, TXT, atau Markdown"
                          : "Click to upload PDF, TXT, or Markdown"}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        {isId
                          ? "Maksimal 8 MB · Brand book, slide PDF, atau ekspor Notion"
                          : "Up to 8 MB · Brand books, PDF decks, or Notion exports"}
                      </p>
                    </>
                  )}
                </div>
              </div>

              {/* Paste existing guidelines or captions */}
              <div>
                <label
                  htmlFor="brand-guideline-paste"
                  className="mb-1.5 block text-xs font-medium text-muted"
                >
                  {isId
                    ? "Atau tempel catatan panduan / 2-5 contoh caption terbaik Anda"
                    : "Or paste guideline notes / 2 to 5 approved captions"}
                </label>
                <textarea
                  id="brand-guideline-paste"
                  rows={6}
                  value={pastedText}
                  onChange={(e) => {
                    setPastedText(e.target.value);
                    setError(null);
                  }}
                  placeholder={
                    isId
                      ? "Contoh: Tempel teks Notion panduan tone of voice, daftar kata yang dilarang klien, atau 3 caption Instagram yang paling mewakili suara brand..."
                      : "Example: Paste your Notion brand voice notes, banned client claims, or 3 Instagram/LinkedIn posts that capture your exact tone..."
                  }
                  className="w-full rounded-xl border border-control bg-white p-3.5 text-sm leading-relaxed text-ink placeholder:text-muted focus:border-rail"
                />
              </div>

              {/* Data privacy reassurance */}
              <div className="flex items-start gap-2.5 rounded-xl border border-hairline bg-subtle/60 px-3.5 py-2.5 text-xs leading-relaxed text-muted">
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-rail"
                  aria-hidden="true"
                />
                <span>
                  {isId
                    ? "Privasi terjaga: dokumen panduan brand disimpan terpisah per akun dengan Row Level Security dan tidak dipakai untuk melatih model AI publik."
                    : "Private by default: your brand guidelines are stored per account with Row Level Security and are never used to train public AI models."}
                </span>
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
                >
                  <AlertTriangle
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-700"
                    aria-hidden="true"
                  />
                  <span>{error}</span>
                </div>
              )}
            </>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-900">
                  <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                  {isId
                    ? "Ekstraksi selesai. Tinjau sebelum diterapkan"
                    : "Extraction complete. Review before applying"}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-emerald-900/90">
                  {extracted.extractionSummary}
                </p>
              </div>

              {/* Selectable import sections */}
              <div className="space-y-2.5">
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-hairline bg-white p-3.5 hover:bg-subtle/40">
                  <input
                    type="checkbox"
                    checked={applyIdentity}
                    onChange={(e) => setApplyIdentity(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-control accent-rail"
                  />
                  <div className="min-w-0 flex-1 text-xs">
                    <div className="font-semibold text-ink">
                      {isId
                        ? `Identitas & Nada Suara: ${extracted.name}`
                        : `Identity & Voice Sliders: ${extracted.name}`}
                    </div>
                    <p className="mt-0.5 text-muted">{extracted.description}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-[11px] text-rail-ink">
                      <span className="rounded-md bg-rail-soft px-2 py-0.5">
                        {archetypeLabel}
                      </span>
                      <span className="rounded-md bg-subtle px-2 py-0.5 text-ink">
                        Formality {extracted.voiceDimensions.formality}/5
                      </span>
                      <span className="rounded-md bg-subtle px-2 py-0.5 text-ink">
                        Humor {extracted.voiceDimensions.humor}/5
                      </span>
                      <span className="rounded-md bg-subtle px-2 py-0.5 text-ink">
                        Enthusiasm {extracted.voiceDimensions.enthusiasm}/5
                      </span>
                      <span className="rounded-md bg-subtle px-2 py-0.5 text-ink">
                        Directness {extracted.voiceDimensions.directness}/5
                      </span>
                    </div>
                  </div>
                </label>

                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-hairline bg-white p-3.5 hover:bg-subtle/40">
                  <input
                    type="checkbox"
                    checked={applyPersona}
                    onChange={(e) => setApplyPersona(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-control accent-rail"
                  />
                  <div className="min-w-0 flex-1 text-xs">
                    <div className="font-semibold text-ink">
                      {isId ? "User Persona" : "User Persona"}:{" "}
                      {extracted.userPersona.personaName || extracted.targetAudience}
                    </div>
                    <p className="mt-0.5 text-muted">
                      {extracted.userPersona.roleOrSegment}
                      {extracted.userPersona.ageRange
                        ? ` · ${extracted.userPersona.ageRange}`
                        : ""}
                      {extracted.userPersona.location
                        ? ` · ${extracted.userPersona.location}`
                        : ""}
                    </p>
                  </div>
                </label>

                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-hairline bg-white p-3.5 hover:bg-subtle/40">
                  <input
                    type="checkbox"
                    checked={applyPillars}
                    onChange={(e) => setApplyPillars(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-control accent-rail"
                  />
                  <div className="min-w-0 flex-1 text-xs">
                    <div className="font-semibold text-ink">
                      {isId
                        ? `Pilar Suara (${extracted.voicePillars.length} ditemukan)`
                        : `Voice Pillars (${extracted.voicePillars.length} extracted)`}
                      {!isPro && extracted.voicePillars.length > 1 && (
                        <span className="ml-1.5 font-normal text-muted">
                          {isId
                            ? "(paket Gratis menerapkan 1 pilar teratas)"
                            : "(Free plan applies top 1 pillar)"}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-muted">
                      {extracted.voicePillars.map((p) => p.title).join(", ")}
                    </p>
                  </div>
                </label>

                {!isGuest && (
                  <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-hairline bg-white p-3.5 hover:bg-subtle/40">
                    <input
                      type="checkbox"
                      checked={applyGlossary}
                      onChange={(e) => setApplyGlossary(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-control accent-rail"
                    />
                    <div className="min-w-0 flex-1 text-xs">
                      <div className="font-semibold text-ink">
                        {isId
                          ? `Glosarium & Guardrail (${extracted.glossaryTerms.length} istilah, ${extracted.keyMessages.length} pesan kunci, ${extracted.forbiddenWords.length} kata terlarang)`
                          : `Glossary & Guardrails (${extracted.glossaryTerms.length} terms, ${extracted.keyMessages.length} key messages, ${extracted.forbiddenWords.length} forbidden)`}
                      </div>
                      {!isPro && (
                        <p className="mt-0.5 text-muted">
                          {isId
                            ? "Paket Gratis menerapkan hingga 3 istilah, 1 pesan kunci, dan 3 kata terlarang."
                            : "Free plan imports up to 3 terms, 1 key message, and 3 forbidden words."}
                        </p>
                      )}
                      {extracted.forbiddenWords.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {extracted.forbiddenWords.slice(0, 5).map((f) => (
                            <span
                              key={f.term}
                              className="rounded-full bg-red-50 px-2 py-0.5 font-mono text-[11px] text-red-800"
                            >
                              {f.term}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </label>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 border-t border-hairline bg-subtle/40 px-5 py-3.5 sm:px-6">
          {extracted ? (
            <>
              <button
                type="button"
                onClick={() => setExtracted(null)}
                className="h-9 rounded-lg border border-hairline bg-white px-3.5 text-xs font-medium text-ink hover:bg-subtle"
              >
                {isId ? "Ubah dokumen" : "Back to upload"}
              </button>
              <button
                type="button"
                onClick={handleApply}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-rail px-4 text-xs font-semibold text-white transition hover:bg-rail-hover"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                {isId ? "Terapkan ke workspace" : "Apply to workspace"}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onClose}
                className="h-9 rounded-lg border border-hairline bg-white px-3.5 text-xs font-medium text-ink hover:bg-subtle"
              >
                {t.modals.cancel}
              </button>
              <button
                type="button"
                disabled={isExtracting || (!selectedFile && !pastedText.trim())}
                onClick={() => void handleExtract()}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-rail px-4 text-xs font-semibold text-white transition hover:bg-rail-hover disabled:opacity-50"
              >
                {isExtracting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {isExtracting
                  ? isId
                    ? "Mengekstrak panduan..."
                    : "Extracting guidelines..."
                  : isId
                    ? "Ekstrak Brand DNA & aturan"
                    : "Extract Brand DNA & rules"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
