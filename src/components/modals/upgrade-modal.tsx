"use client";

import React, { useEffect } from "react";
import { Check, Crown, X, Zap } from "lucide-react";
import { UpgradeReason, useBrandRail } from "@/context/brandrail-context";
import { UiLanguage } from "@/lib/i18n";

const REASON_COPY: Record<
  UiLanguage,
  Record<UpgradeReason, { badge: string; title: string; subtitle: string }>
> = {
  en: {
    brand_limit: {
      badge: "Free plan limit (1 brand)",
      title: "Manage multiple brands for your clients",
      subtitle:
        "The Free plan supports 1 brand profile. Upgrade to Pro to create unlimited brand workspaces.",
    },
    generation_quota: {
      badge: "Monthly quota reached",
      title: "Keep drafting content without limits",
      subtitle:
        "You have used all 10 monthly Free generations. Upgrade to Pro for unlimited content generation and audits.",
    },
    rule_limit: {
      badge: "Rule limit (25 rules)",
      title: "Store every glossary rule and blocked claim",
      subtitle:
        "The Free plan includes up to 25 rules across terminology, key messages, and forbidden phrases. Upgrade to Pro for unlimited rules.",
    },
    general: {
      badge: "BrandRail Pro",
      title: "Scale your brand voice workspace",
      subtitle:
        "Built for agencies, freelance copywriters, and brand teams publishing consistent copy every day.",
    },
  },
  id: {
    brand_limit: {
      badge: "Batas paket Gratis (1 brand)",
      title: "Kelola banyak brand untuk klien Anda",
      subtitle:
        "Paket Gratis mendukung 1 profil brand. Upgrade ke Pro untuk membuat workspace brand tanpa batas.",
    },
    generation_quota: {
      badge: "Kuota bulanan tercapai",
      title: "Lanjutkan produksi konten tanpa batas",
      subtitle:
        "Kuota 10 generasi bulanan pada paket Gratis telah terpakai habis. Upgrade ke Pro untuk generasi tanpa batas.",
    },
    rule_limit: {
      badge: "Batas aturan (25 aturan)",
      title: "Simpan seluruh pedoman dan glosarium brand Anda",
      subtitle:
        "Paket Gratis dibatasi hingga 25 aturan terminologi, pesan kunci, dan daftar blokir. Upgrade ke Pro untuk aturan tanpa batas.",
    },
    general: {
      badge: "BrandRail Pro",
      title: "Tingkatkan kapasitas studio brand Anda",
      subtitle:
        "Dirancang untuk agensi, copywriter lepas, dan tim konten yang menjaga konsistensi suara brand setiap hari.",
    },
  },
};

export function UpgradeModal() {
  const {
    upgradeModalOpen,
    upgradeReason,
    closeUpgradeModal,
    upgradeToPro,
    uiLanguage,
    t,
  } = useBrandRail();

  useEffect(() => {
    if (!upgradeModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeUpgradeModal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [upgradeModalOpen, closeUpgradeModal]);

  if (!upgradeModalOpen) return null;

  const isId = uiLanguage === "id";
  const copy = REASON_COPY[uiLanguage][upgradeReason];

  const monthlyFeatures = isId
    ? [
        "Profil brand tanpa batas",
        "Generasi konten dan audit Brand DNA tanpa batas",
        "Glosarium, pesan kunci, dan daftar blokir tanpa batas",
      ]
    : [
        "Unlimited brand profiles",
        "Unlimited content generation and Brand DNA audits",
        "Unlimited glossary, key messages, and forbidden rules",
      ];

  const agencyFeatures = isId
    ? [
        "Semua kapasitas paket Pro tanpa batas",
        "Pergantian multi-brand dan glosarium terpisah per klien",
        "Kalender copy multi-kanal dalam Bahasa Indonesia & Inggris",
      ]
    : [
        "Everything included in Pro with unlimited usage",
        "Isolated multi-brand switching for agency clients",
        "Multi-channel copy calendar in English & Indonesian",
      ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upgrade-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeUpgradeModal();
      }}
    >
      <div className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-hairline bg-white shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-hairline px-5 py-4 sm:px-6 sm:py-5">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-rail-border bg-rail-soft px-3 py-0.5 text-xs font-semibold text-rail-ink">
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
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-muted transition hover:bg-subtle hover:text-ink"
            aria-label={t.modals.close}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
          <div className="flex flex-col justify-between rounded-xl border border-hairline bg-canvas p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-ink">
                  {isId ? "Pro Bulanan" : "Pro Monthly"}
                </span>
                <span className="text-sm font-semibold text-ink">
                  {isId ? "Rp 299rb / bln" : "$19 / mo"}
                </span>
              </div>
              <p className="mt-2 text-xs text-muted">
                {isId
                  ? "Cocok untuk freelancer dan tim kecil yang memproduksi konten rutin."
                  : "Best for freelancers and small teams publishing content every week."}
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-ink">
                {monthlyFeatures.map((feat) => (
                  <li key={feat} className="flex items-start gap-2">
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
              onClick={upgradeToPro}
              className="mt-6 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-control bg-white px-4 py-2 text-sm font-semibold text-ink transition hover:bg-subtle"
            >
              <Zap className="h-4 w-4 text-rail" aria-hidden="true" />
              {t.modals.upgrade.tryProBtn}
            </button>
          </div>

          <div className="flex flex-col justify-between rounded-xl border-2 border-rail bg-white p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-rail-ink">
                  {isId ? "Agensi Lifetime" : "Agency Lifetime"}
                </span>
                <span className="rounded-full bg-rail-soft px-2.5 py-0.5 text-[11px] font-semibold text-rail-ink">
                  {t.modals.upgrade.badgePopular}
                </span>
              </div>
              <p className="mt-2 text-xs text-muted">
                {isId
                  ? "Untuk agensi yang mengelola pedoman suara banyak klien sekaligus."
                  : "For agencies managing voice guidelines across multiple client brands."}
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-ink">
                {agencyFeatures.map((feat) => (
                  <li key={feat} className="flex items-start gap-2">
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
              onClick={upgradeToPro}
              className="mt-6 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-rail px-4 py-2 text-sm font-semibold text-white transition hover:bg-rail-hover"
            >
              <Crown className="h-4 w-4" aria-hidden="true" />
              {t.modals.upgrade.tryProBtn}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-b-2xl border-t border-hairline bg-canvas px-5 py-3.5 text-xs text-muted sm:px-6">
          <span>{t.modals.upgrade.footerNote}</span>
          <button
            type="button"
            onClick={closeUpgradeModal}
            className="min-h-[36px] px-2 font-medium text-ink hover:underline"
          >
            {t.modals.upgrade.closeBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
