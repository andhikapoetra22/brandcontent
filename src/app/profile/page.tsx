"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Check, Crown, LogOut, User } from "lucide-react";
import { GoogleIcon } from "@/components/modals/upgrade-modal";
import { useBrandRail } from "@/context/brandrail-context";

export default function ProfilePage() {
  const router = useRouter();
  const {
    state,
    authSession,
    isGuest,
    isPro,
    effectiveGenerationsLimit,
    remainingGenerations,
    updateAccountName,
    loginWithGoogle,
    authError,
    logout,
    openUpgradeModal,
    uiLanguage,
    setUiLanguage,
    t,
  } = useBrandRail();

  const [displayName, setDisplayName] = useState(authSession?.name ?? "");
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (authSession?.name) {
      setDisplayName(authSession.name);
    }
  }, [authSession?.name]);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    updateAccountName(displayName);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleSignOut = () => {
    logout();
    router.push("/login");
  };

  const usagePercent = isPro
    ? 100
    : Math.max(
        0,
        Math.min(100, (remainingGenerations / effectiveGenerationsLimit) * 100)
      );

  const accountTypeText = isGuest
    ? t.header.guest
    : isPro
    ? t.nav.proUnlimited
    : uiLanguage === "id"
    ? "Akun Google (Gratis)"
    : "Google Account (Free)";

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          {t.profile.title}
        </h1>
        <p className="mt-1 text-sm text-muted">{t.profile.subtitle}</p>
      </div>

      {/* Account Details */}
      <section className="rounded-xl border border-hairline bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-5">
          <div className="flex items-center gap-3.5">
            <span className="inline-flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-rail-soft text-rail-ink">
              {authSession?.avatarUrl ? (
                <img
                  src={authSession.avatarUrl}
                  alt={authSession.name}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                <User className="h-5 w-5" aria-hidden="true" />
              )}
            </span>
            <div>
              <div className="text-base font-semibold text-ink">
                {authSession?.name || "Guest"}
              </div>
              <div className="text-xs text-muted">
                {authSession?.email || accountTypeText}
              </div>
            </div>
          </div>

          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              isGuest
                ? "border border-amber-200 bg-amber-50 text-amber-900"
                : isPro
                ? "bg-rail text-white"
                : "border border-rail-border bg-rail-soft text-rail-ink"
            }`}
          >
            {accountTypeText}
          </span>
        </div>

        <form onSubmit={handleSaveName} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="profile-display-name"
                className="mb-1.5 block text-xs font-medium text-muted"
              >
                {t.profile.displayNameLabel}
              </label>
              <input
                id="profile-display-name"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="h-10 w-full rounded-lg border border-control bg-white px-3.5 text-sm text-ink focus:border-rail"
              />
            </div>

            {authSession?.email && (
              <div>
                <label
                  htmlFor="profile-email-readonly"
                  className="mb-1.5 block text-xs font-medium text-muted"
                >
                  {t.profile.emailLabel}
                </label>
                <input
                  id="profile-email-readonly"
                  type="email"
                  readOnly
                  value={authSession.email}
                  className="h-10 w-full rounded-lg border border-hairline bg-subtle px-3.5 text-sm text-muted"
                />
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2.5">
              <button
                type="submit"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-rail px-4 text-xs font-semibold text-white transition hover:bg-rail-hover"
              >
                {uiLanguage === "id" ? "Simpan nama" : "Save name"}
              </button>
              {savedNotice && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.profile.savedNameNotice}
                </span>
              )}
            </div>

            {isGuest && (
              <button
                type="button"
                onClick={() => void loginWithGoogle()}
                className="inline-flex h-9 items-center gap-2 rounded-full bg-gradient-to-r from-[#0F5A5E] to-[#0E7490] px-4 text-xs font-semibold text-white transition hover:brightness-110"
              >
                <GoogleIcon className="h-3.5 w-3.5 rounded-full bg-white p-0.5" />
                {t.profile.switchToGoogle}
              </button>
            )}
          </div>

          {authError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs leading-relaxed text-red-800"
            >
              <AlertTriangle
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-700"
                aria-hidden="true"
              />
              <span>{authError}</span>
            </div>
          )}
        </form>
      </section>

      {/* Plan & Usage */}
      <section className="rounded-xl border border-hairline bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[15px] font-semibold text-ink">
            {t.profile.planSection}
          </h2>
          {!isPro && !isGuest && (
            <button
              type="button"
              onClick={() => openUpgradeModal("general")}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-rail-border bg-rail-soft px-3.5 text-xs font-semibold text-rail-ink transition hover:bg-rail-border/50"
            >
              <Crown className="h-3.5 w-3.5" aria-hidden="true" />
              {t.nav.upgrade}
            </button>
          )}
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-hairline bg-subtle/60 p-4">
            <div className="text-xs text-muted">{t.profile.planUsageLabel}</div>
            <div className="mt-1 text-base font-semibold text-ink">
              {isPro
                ? t.nav.proUnlimited
                : isGuest
                ? t.nav.guestLeft(remainingGenerations, effectiveGenerationsLimit)
                : t.nav.freeLeft(remainingGenerations, effectiveGenerationsLimit)}
            </div>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-segment">
              <div
                className="h-full rounded-full bg-rail transition-all"
                style={{ width: `${usagePercent}%` }}
              />
            </div>
          </div>

          <div className="rounded-xl border border-hairline bg-subtle/60 p-4">
            <div className="text-xs text-muted">{t.profile.brandsUsedLabel}</div>
            <div className="mt-1 text-base font-semibold text-ink">
              {isPro ? state.brands.length : `${state.brands.length} / 1`}
            </div>
            <p className="mt-1.5 text-xs text-muted">
              {isPro
                ? uiLanguage === "id"
                  ? "Profil brand tanpa batas aktif"
                  : "Unlimited brand profiles active"
                : uiLanguage === "id"
                ? "Termasuk 1 profil brand aktif"
                : "Includes 1 active brand profile"}
            </p>
          </div>
        </div>
      </section>

      {/* Preferences & Sign Out */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-hairline bg-white p-6">
        <div>
          <h2 className="text-[15px] font-semibold text-ink">
            {t.profile.preferencesSection}
          </h2>
          <p className="mt-0.5 text-xs text-muted">{t.profile.languageLabel}</p>
        </div>

        <div className="flex items-center gap-3">
          <div
            role="group"
            aria-label={t.profile.languageLabel}
            className="inline-flex h-9 items-center rounded-lg border border-hairline bg-subtle p-0.5"
          >
            <button
              type="button"
              onClick={() => setUiLanguage("id")}
              aria-pressed={uiLanguage === "id"}
              className={`h-full rounded-md px-3 text-xs font-semibold transition ${
                uiLanguage === "id"
                  ? "bg-white text-ink shadow-sm"
                  : "text-muted hover:text-ink"
              }`}
            >
              ID
            </button>
            <button
              type="button"
              onClick={() => setUiLanguage("en")}
              aria-pressed={uiLanguage === "en"}
              className={`h-full rounded-md px-3 text-xs font-semibold transition ${
                uiLanguage === "en"
                  ? "bg-white text-ink shadow-sm"
                  : "text-muted hover:text-ink"
              }`}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3.5 text-xs font-medium text-red-700 transition hover:bg-red-50"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            {t.profile.signOut}
          </button>
        </div>
      </section>
    </div>
  );
}
