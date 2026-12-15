"use client";

import React, { useEffect, useState } from "react";
import { Plus, X } from "lucide-react";
import { LanguageSelect } from "@/components/ui/language-select";
import { useBrandRail } from "@/context/brandrail-context";
import { OutputLanguage } from "@/types/brandrail";

export function NewBrandModal() {
  const { newBrandModalOpen, closeNewBrandModal, createBrand, t } =
    useBrandRail();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [targetAudience, setTargetAudience] = useState("");
  const [primaryLanguage, setPrimaryLanguage] = useState<OutputLanguage>("id");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!newBrandModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeNewBrandModal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [newBrandModalOpen, closeNewBrandModal]);

  if (!newBrandModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !description.trim()) {
      setError(t.modals.newBrand.errorRequired);
      return;
    }

    const ok = createBrand({
      name,
      description,
      targetAudience:
        targetAudience.trim() || "Pelanggan digital & pelaku usaha modern.",
      primaryLanguage,
    });

    if (ok) {
      setName("");
      setDescription("");
      setTargetAudience("");
      setPrimaryLanguage("id");
      setError("");
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-brand-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeNewBrandModal();
      }}
    >
      <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-hairline bg-surface shadow-xl">
        <div className="flex items-center justify-between border-b border-hairline px-5 py-4 sm:px-6">
          <div>
            <h2 id="new-brand-title" className="text-base font-semibold text-ink">
              {t.modals.newBrand.title}
            </h2>
            <p className="text-xs text-muted">
              {t.modals.newBrand.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={closeNewBrandModal}
            aria-label={t.modals.close}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-muted hover:bg-gray-100 hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5 sm:p-6">
          <div>
            <label
              htmlFor="new-brand-name"
              className="mb-1.5 block text-xs font-medium text-ink"
            >
              {t.modals.newBrand.nameLabel}
            </label>
            <input
              id="new-brand-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.modals.newBrand.namePlaceholder}
              className="w-full rounded-lg border border-control bg-white px-3 py-2.5 text-sm text-ink transition focus:border-ink"
            />
          </div>

          <div>
            <label
              htmlFor="new-brand-desc"
              className="mb-1.5 block text-xs font-medium text-ink"
            >
              {t.modals.newBrand.descLabel}
            </label>
            <textarea
              id="new-brand-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t.modals.newBrand.descPlaceholder}
              className="w-full rounded-lg border border-control bg-white px-3 py-2.5 text-sm text-ink transition focus:border-ink"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="new-brand-audience"
                className="mb-1.5 block text-xs font-medium text-ink"
              >
                {t.modals.newBrand.audienceLabel}
              </label>
              <input
                id="new-brand-audience"
                type="text"
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                placeholder={t.modals.newBrand.audiencePlaceholder}
                className="w-full rounded-lg border border-control bg-white px-3 py-2.5 text-sm text-ink transition focus:border-ink"
              />
            </div>

            <div>
              <label
                htmlFor="new-brand-lang"
                className="mb-1.5 block text-xs font-medium text-ink"
              >
                {t.modals.newBrand.langLabel}
              </label>
              <LanguageSelect
                id="new-brand-lang"
                value={primaryLanguage}
                onChange={setPrimaryLanguage}
                menuHeader={t.modals.newBrand.langLabel}
                options={[
                  { value: "id", label: t.brandDna.langIndonesian },
                  { value: "en", label: t.brandDna.langEnglish },
                  { value: "both", label: t.brandDna.langBoth },
                ]}
              />
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800"
            >
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={closeNewBrandModal}
              className="min-h-[44px] rounded-lg border border-control px-4 py-2 text-sm font-medium text-ink hover:bg-gray-50"
            >
              {t.modals.cancel}
            </button>
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-rail px-4 py-2 text-sm font-medium text-white hover:bg-rail-hover"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {t.modals.newBrand.saveBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
