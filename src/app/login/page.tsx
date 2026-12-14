"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, UserCheck } from "lucide-react";
import { BrandMark } from "@/components/layout/brand-mark";
import { useBrandRail } from "@/context/brandrail-context";

export default function LoginPage() {
  const router = useRouter();
  const { uiLanguage, setUiLanguage, t, loginAsGuest, loginWithEmail } =
    useBrandRail();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleGuestLogin = () => {
    loginAsGuest();
    router.push("/overview");
  };

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    loginWithEmail(email);
    router.push("/overview");
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      {/* Minimal Top Bar */}
      <header className="border-b border-hairline bg-white">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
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
          </div>
        </div>
      </header>

      {/* Centered Auth Container */}
      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center">
            <h1 className="text-2xl font-semibold tracking-tight text-ink">
              {t.login.title}
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              {t.login.subtitle}
            </p>
          </div>

          <div className="space-y-6 rounded-2xl border border-hairline bg-white p-6 shadow-[0_6px_24px_rgba(24,24,27,0.05)] sm:p-7">
            {/* Primary Guest Access Card */}
            <div className="rounded-xl border border-rail-border bg-rail-soft/60 p-4">
              <span className="inline-block rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-rail-ink ring-1 ring-rail-border">
                {t.login.guestBadge}
              </span>
              <h2 className="mt-2.5 text-[15px] font-semibold text-ink">
                {t.login.guestTitle}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                {t.login.guestDesc}
              </p>
              <button
                type="button"
                onClick={handleGuestLogin}
                className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-rail px-4 text-sm font-semibold text-white transition hover:bg-rail-hover"
              >
                <UserCheck className="h-4 w-4" aria-hidden="true" />
                {t.login.guestBtn}
              </button>
            </div>

            {/* Divider */}
            <div className="relative flex items-center justify-center">
              <div className="w-full border-t border-hairline" />
              <span className="absolute bg-white px-3 text-xs text-muted">
                {t.login.divider}
              </span>
            </div>

            {/* Email Sign-In Form */}
            <form onSubmit={handleEmailSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1.5 block text-xs font-medium text-muted"
                >
                  {t.login.emailLabel}
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.login.emailPlaceholder}
                  className="h-10 w-full rounded-lg border border-control bg-white px-3.5 text-sm text-ink placeholder:text-muted focus:border-rail"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1.5 block text-xs font-medium text-muted"
                >
                  {t.login.passwordLabel}
                </label>
                <input
                  id="login-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.login.passwordPlaceholder}
                  className="h-10 w-full rounded-lg border border-control bg-white px-3.5 text-sm text-ink placeholder:text-muted focus:border-rail"
                />
              </div>

              <button
                type="submit"
                className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-hairline bg-subtle px-4 text-sm font-semibold text-ink transition hover:bg-segment"
              >
                {t.login.signInBtn}
                <ArrowRight className="h-4 w-4 text-muted" aria-hidden="true" />
              </button>
            </form>
          </div>

          <p className="text-center text-xs text-muted">{t.login.footerHint}</p>
        </div>
      </main>
    </div>
  );
}
