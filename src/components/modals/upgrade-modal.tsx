"use client";

import React, { useEffect } from "react";
import { Check, Crown, X, Zap } from "lucide-react";
import { UpgradeReason, useBrandRail } from "@/context/brandrail-context";

const REASON_COPY: Record<
  UpgradeReason,
  { badge: string; title: string; subtitle: string }
> = {
  brand_limit: {
    badge: "Free Plan Limit (1 Brand)",
    title: "Kelola Multi-Brand untuk Agensi & Klien Anda",
    subtitle:
      "Paket Free mendukung maksimal 1 Brand Profile. Aktifkan mode Pro untuk membuat brand tanpa batas.",
  },
  generation_quota: {
    badge: "Monthly Quota Reached",
    title: "Lanjutkan Produksi Konten Tanpa Batas",
    subtitle:
      "Kuota 10 generasi bulanan pada paket Free telah terpakai habis. Aktifkan mode Pro untuk membuka kuota penuh.",
  },
  rule_limit: {
    badge: "Vault Limit (25 Rules)",
    title: "Simpan Seluruh Pedoman & Glossary Brand Anda",
    subtitle:
      "Paket Free dibatasi hingga 25 aturan (Terminology, Key Messages, dan Forbidden List). Aktifkan mode Pro untuk aturan tanpa batas.",
  },
  general: {
    badge: "Demo Plan Preview",
    title: "Tingkatkan Kapasitas Studio Brand Anda",
    subtitle:
      "Dirancang untuk agensi, freelancer, dan tim konten yang menjaga konsistensi suara brand setiap hari.",
  },
};

export function UpgradeModal() {
  const { upgradeModalOpen, upgradeReason, closeUpgradeModal, upgradeToPro } =
    useBrandRail();

  useEffect(() => {
    if (!upgradeModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeUpgradeModal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [upgradeModalOpen, closeUpgradeModal]);

  if (!upgradeModalOpen) return null;

  const copy = REASON_COPY[upgradeReason];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upgrade-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeUpgradeModal();
      }}
    >
      <div className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-hairline bg-surface shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-hairline px-5 py-4 sm:px-6 sm:py-5">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-900">
              <Crown className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.badge}
            </span>
            <h2
              id="upgrade-modal-title"
              className="mt-2.5 text-xl font-semibold tracking-tight text-ink"
            >
              {copy.title}
            </h2>
            <p className="mt-1 text-sm text-muted">{copy.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={closeUpgradeModal}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-muted transition hover:bg-gray-100 hover:text-ink"
            aria-label="Close upgrade modal"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
          <div className="flex flex-col justify-between rounded-xl border border-hairline bg-canvas p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-ink">
                  Pro Monthly
                </span>
                <span className="rounded border border-hairline bg-white px-2 py-0.5 text-xs font-medium text-muted">
                  Demo Preview
                </span>
              </div>
              <p className="mt-2 text-xs text-muted">
                Cocok untuk freelancer dan tim kecil yang memproduksi konten rutin.
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-ink">
                <li className="flex items-start gap-2">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                    aria-hidden="true"
                  />
                  <span>Brand Profiles tanpa batas</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                    aria-hidden="true"
                  />
                  <span>Generasi konten Gemini tanpa batas</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                    aria-hidden="true"
                  />
                  <span>Glossary & Guardrails tanpa batas</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={upgradeToPro}
              className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-control bg-white px-4 py-2.5 text-sm font-medium text-ink transition hover:bg-gray-50 active:bg-gray-100"
            >
              <Zap className="h-4 w-4" aria-hidden="true" />
              Aktifkan Pro Demo
            </button>
          </div>

          <div className="flex flex-col justify-between rounded-xl border-2 border-ink bg-white p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-ink">
                  Agency Lifetime
                </span>
                <span className="rounded bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-800 ring-1 ring-emerald-200">
                  One-time Demo
                </span>
              </div>
              <p className="mt-2 text-xs text-muted">
                Untuk agensi yang mengelola pedoman suara banyak klien sekaligus.
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-ink">
                <li className="flex items-start gap-2">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                    aria-hidden="true"
                  />
                  <span>Semua kapasitas Pro tanpa batas</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                    aria-hidden="true"
                  />
                  <span>Multi-brand switching & vault terisolasi</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                    aria-hidden="true"
                  />
                  <span>Pengecekan guardrail otomatis per klien</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={upgradeToPro}
              className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-ink px-4 py-2.5 text-sm font-medium text-white transition hover:bg-gray-800 active:bg-black"
            >
              <Crown className="h-4 w-4" aria-hidden="true" />
              Coba Mode Pro Sekarang
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-b-2xl border-t border-hairline bg-canvas px-5 py-3.5 text-xs text-muted sm:px-6">
          <span>
            Prototype mode: Anda juga dapat beralih Free / Pro lewat toggle{" "}
            <strong className="font-medium text-ink">Dev Mode</strong> di sidebar.
          </span>
          <button
            type="button"
            onClick={closeUpgradeModal}
            className="min-h-[36px] px-2 font-medium text-ink hover:underline"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
