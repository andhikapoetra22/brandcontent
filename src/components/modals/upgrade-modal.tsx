"use client";

import React, { useEffect } from "react";
import { AlertTriangle, Check, Crown, X, Zap } from "lucide-react";
import { UpgradeReason, useBrandRail } from "@/context/brandrail-context";
import { UiLanguage } from "@/lib/i18n";

const REASON_COPY: Record<
  UiLanguage,
  Record<UpgradeReason, { badge: string; title: string; subtitle: string }>
> = {
  en: {
    guest_limit: {
      badge: "Guest preview limit",
      title: "Sign in with Google for free to continue",
      subtitle:
        "Guest mode includes Brand DNA and 2 Content studio tries. Sign in with Google for free to unlock all modules and 5 monthly generations.",
    },
    brand_limit: {
      badge: "Free plan limit (1 brand)",
      title: "Manage multiple brands for your clients",
      subtitle:
        "The Free Google plan includes 1 brand profile. Upgrade to Pro to create unlimited brand workspaces.",
    },
    pillar_limit: {
      badge: "Free plan limit (1 voice pillar)",
      title: "Build a complete set of voice pillars",
      subtitle:
        "The Free plan includes 1 voice pillar per brand. Upgrade to Pro for unlimited On-Brand vs. Off-Brand pillars.",
    },
    terminology_limit: {
      badge: "Free plan limit (3 terminology pairs)",
      title: "Unlock unlimited terminology rules",
      subtitle:
        "The Free plan supports up to 3 preferred vs. avoided terminology pairs. Upgrade to Pro for unlimited glossary rules.",
    },
    key_message_limit: {
      badge: "Free plan limit (1 key message)",
      title: "Save all your product key messages",
      subtitle:
        "The Free plan includes 1 reusable key message. Upgrade to Pro to store unlimited selling points and proofs.",
    },
    forbidden_limit: {
      badge: "Free plan limit (3 forbidden words)",
      title: "Block every risky claim and competitor name",
      subtitle:
        "The Free plan supports up to 3 forbidden words. Upgrade to Pro for an unlimited negative constraints vault.",
    },
    generation_quota: {
      badge: "Monthly quota reached (5 / 5)",
      title: "Keep drafting content without limits",
      subtitle:
        "You have used all 5 Free Content studio generations this month. Upgrade to Pro for unlimited monthly generations.",
    },
    general: {
      badge: "BrandRail Pro",
      title: "Scale your brand voice workspace",
      subtitle:
        "Built for agencies, freelance copywriters, and brand teams publishing consistent copy every day.",
    },
  },
  id: {
    guest_limit: {
      badge: "Batas pratinjau tamu",
      title: "Masuk dengan Google gratis untuk melanjutkan",
      subtitle:
        "Mode tamu mencakup Brand DNA dan 2 kali coba Studio konten. Masuk dengan Google gratis untuk membuka seluruh fitur dan 5 generasi per bulan.",
    },
    brand_limit: {
      badge: "Batas paket Gratis (1 brand)",
      title: "Kelola banyak brand untuk klien Anda",
      subtitle:
        "Paket Gratis akun Google mendukung 1 profil brand. Upgrade ke Pro untuk membuat workspace brand tanpa batas.",
    },
    pillar_limit: {
      badge: "Batas paket Gratis (1 pilar suara)",
      title: "Susun seluruh pilar nada suara brand Anda",
      subtitle:
        "Paket Gratis mendukung 1 pilar suara per brand. Upgrade ke Pro untuk membuat pilar On-Brand vs. Off-Brand tanpa batas.",
    },
    terminology_limit: {
      badge: "Batas paket Gratis (3 terminologi)",
      title: "Buka aturan terminologi tanpa batas",
      subtitle:
        "Paket Gratis mendukung hingga 3 pasangan terminologi. Upgrade ke Pro untuk menyimpan seluruh glosarium brand Anda.",
    },
    key_message_limit: {
      badge: "Batas paket Gratis (1 pesan kunci)",
      title: "Simpan semua keunggulan produk Anda",
      subtitle:
        "Paket Gratis mendukung 1 pesan kunci. Upgrade ke Pro untuk menyimpan pesan kunci dan bukti produk tanpa batas.",
    },
    forbidden_limit: {
      badge: "Batas paket Gratis (3 kata terlarang)",
      title: "Blokir seluruh klaim berisiko dan nama kompetitor",
      subtitle:
        "Paket Gratis mendukung hingga 3 kata terlarang. Upgrade ke Pro untuk daftar blokir tanpa batas.",
    },
    generation_quota: {
      badge: "Kuota bulanan tercapai (5 / 5)",
      title: "Lanjutkan produksi konten tanpa batas",
      subtitle:
        "Kuota 5 generasi Studio konten bulan ini pada paket Gratis sudah habis. Upgrade ke Pro untuk generasi tanpa batas.",
    },
    general: {
      badge: "BrandRail Pro",
      title: "Tingkatkan kapasitas studio brand Anda",
      subtitle:
        "Dirancang untuk agensi, copywriter lepas, dan tim konten yang menjaga konsistensi suara brand setiap hari.",
    },
  },
};

export function GoogleIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45c-.28 1.48-1.12 2.74-2.38 3.58v2.97h3.85c2.25-2.07 3.57-5.13 3.57-8.58z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.85-2.97c-1.07.72-2.44 1.15-4.09 1.15-3.15 0-5.82-2.13-6.77-4.99H1.25v3.07C3.23 21.29 7.3 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.23 14.28c-.24-.72-.38-1.49-.38-2.28s.14-1.56.38-2.28V6.65H1.25C.45 8.24 0 10.07 0 12s.45 3.76 1.25 5.35l3.98-3.07z"
      />
      <path
        fill="#EA4335"
        d="M12 4.73c1.76 0 3.34.61 4.59 1.79l3.44-3.44C17.95 1.19 15.24 0 12 0 7.3 0 3.23 2.71 1.25 6.65l3.98 3.07C6.18 6.86 8.85 4.73 12 4.73z"
      />
    </svg>
  );
}

export function UpgradeModal() {
  const {
    upgradeModalOpen,
    upgradeReason,
    closeUpgradeModal,
    upgradeToPro,
    loginWithGoogle,
    authError,
    isGuest,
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
  const showGooglePrompt = isGuest || upgradeReason === "guest_limit";
  const copy = REASON_COPY[uiLanguage][upgradeReason];

  const freeGoogleFeatures = isId
    ? [
        "1 profil brand & 1 pilar suara",
        "3 terminologi, 1 pesan kunci, 3 kata terlarang",
        "Cek kesesuaian & Kalender copy gratis tanpa batas",
        "5 generasi Studio konten per bulan",
      ]
    : [
        "1 brand profile & 1 voice pillar",
        "3 terminology pairs, 1 key message, 3 forbidden words",
        "Unlimited Copy checker & Copy calendar",
        "5 Content studio generations per month",
      ];

  const monthlyFeatures = isId
    ? [
        "Profil brand & pilar suara tanpa batas",
        "Glosarium, pesan kunci, dan daftar blokir tanpa batas",
        "Generasi Studio konten tanpa batas setiap bulan",
      ]
    : [
        "Unlimited brand profiles & voice pillars",
        "Unlimited terminology, key messages, and forbidden words",
        "Unlimited Content studio generations every month",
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
        "Multi-channel copy calendar in Indonesian & English",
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

        {showGooglePrompt ? (
          <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
            <div className="flex flex-col justify-between rounded-xl border-2 border-rail bg-white p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-rail-ink">
                    {isId ? "Gratis dengan Google" : "Free with Google"}
                  </span>
                  <span className="rounded-full bg-rail-soft px-2.5 py-0.5 text-[11px] font-semibold text-rail-ink">
                    {isId ? "Rp 0" : "$0"}
                  </span>
                </div>
                <p className="mt-2 text-xs text-muted">
                  {isId
                    ? "Buka seluruh fitur workspace tanpa biaya dengan masuk menggunakan akun Google."
                    : "Unlock every workspace module for free by signing in with your Google account."}
                </p>
                <ul className="mt-4 space-y-2.5 text-sm text-ink">
                  {freeGoogleFeatures.map((feat) => (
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
                onClick={() => void loginWithGoogle()}
                className="mt-6 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-rail px-4 py-2 text-sm font-semibold text-white transition hover:bg-rail-hover"
              >
                <GoogleIcon className="h-4 w-4 rounded-full bg-white p-0.5" />
                {t.login.googleBtn}
              </button>
              {authError && (
                <div
                  role="alert"
                  className="mt-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs leading-relaxed text-red-800"
                >
                  <AlertTriangle
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-700"
                    aria-hidden="true"
                  />
                  <span>{authError}</span>
                </div>
              )}
            </div>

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
                    ? "Untuk tim dan agensi yang membutuhkan kapasitas penuh tanpa batas."
                    : "For teams and agencies needing unlimited brands, rules, and generations."}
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
          </div>
        ) : (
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
        )}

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
