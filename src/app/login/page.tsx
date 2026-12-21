"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowLeft, Loader2, UserCheck } from "lucide-react";
import { BrandMark } from "@/components/layout/brand-mark";
import { GoogleIcon } from "@/components/modals/upgrade-modal";
import { useBrandRail } from "@/context/brandrail-context";

export default function LoginPage() {
  const router = useRouter();
  const {
    uiLanguage,
    setUiLanguage,
    t,
    loginAsGuest,
    loginWithGoogle,
    authError,
    clearAuthError,
  } = useBrandRail();
  const [signingInGoogle, setSigningInGoogle] = useState(false);

  const handleGoogleLogin = async () => {
    clearAuthError();
    setSigningInGoogle(true);
    const result = await loginWithGoogle();
    if (!result.ok) {
      setSigningInGoogle(false);
    }
  };

  const handleGuestLogin = () => {
    loginAsGuest();
    router.push("/overview");
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-white text-ink">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[400px] bg-[radial-gradient(ellipse_75%_55%_at_50%_-10%,rgba(13,148,136,0.12),rgba(14,165,233,0.05)_45%,rgba(255,255,255,0)_75%)]"
      />

      {/* Minimal White Top Bar */}
      <header className="relative z-10 border-b border-hairline/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-muted transition hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            {t.login.backHome}
          </Link>

          <Link href="/" className="flex items-center gap-2">
            <BrandMark className="h-6 w-6" />
            <span className="text-[15px] font-semibold tracking-tight text-ink">
              BrandRail
            </span>
          </Link>

          <div
            role="group"
            aria-label="Interface language"
            className="inline-flex h-8 items-center rounded-lg border border-hairline bg-subtle p-0.5"
          >
            <button
              type="button"
              onClick={() => setUiLanguage("id")}
              aria-pressed={uiLanguage === "id"}
              className={`h-full rounded-md px-2 text-xs font-semibold transition ${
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
              className={`h-full rounded-md px-2 text-xs font-semibold transition ${
                uiLanguage === "en"
                  ? "bg-white text-ink shadow-sm"
                  : "text-muted hover:text-ink"
              }`}
            >
              EN
            </button>
          </div>
        </div>
      </header>

      {/* Simple, Scannable Login Stage */}
      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-14 sm:px-6">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center">
            <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              {t.login.title}
            </h1>
            <p className="mt-2 text-sm text-muted">{t.login.subtitle}</p>
          </div>

          <div className="space-y-5 rounded-2xl border border-hairline bg-white p-6 shadow-[0_18px_48px_rgba(15,23,42,0.06)] sm:p-7">
            {/* Google Sign-In */}
            <div className="space-y-2.5">
              <button
                type="button"
                disabled={signingInGoogle}
                onClick={handleGoogleLogin}
                className="inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#0F5A5E] to-[#0E7490] px-5 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(15,90,94,0.22)] transition hover:brightness-110 disabled:opacity-60"
              >
                {signingInGoogle ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <GoogleIcon className="h-4 w-4 rounded-full bg-white p-0.5" />
                )}
                {t.login.googleBtn}
              </button>
              <p className="text-center text-xs leading-relaxed text-muted">
                {t.login.googleDesc}
              </p>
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
            </div>

            {/* Clean Divider */}
            <div className="relative flex items-center justify-center">
              <div className="w-full border-t border-hairline" />
              <span className="absolute bg-white px-3 text-xs text-muted">
                {t.login.divider}
              </span>
            </div>

            {/* Guest Trial */}
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleGuestLogin}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-control bg-white px-5 text-sm font-semibold text-ink transition hover:bg-subtle"
              >
                <UserCheck className="h-4 w-4 text-muted" aria-hidden="true" />
                {t.login.guestBtn}
              </button>
              <p className="text-center text-xs leading-relaxed text-muted">
                {t.login.guestDesc}
              </p>
            </div>
          </div>

          <p className="text-center text-xs text-muted">{t.login.footerHint}</p>
        </div>
      </main>
    </div>
  );
}
