"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, Loader2 } from "lucide-react";
import { BrandMark } from "@/components/layout/brand-mark";
import { useBrandRail } from "@/context/brandrail-context";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export default function AuthCallbackPage() {
  const router = useRouter();
  const { uiLanguage } = useBrandRail();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const finishAuth = async () => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        if (active) {
          setErrorMessage(
            uiLanguage === "id"
              ? "Konfigurasi Supabase belum aktif. Tambahkan NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY terlebih dahulu."
              : "Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY first."
          );
        }
        return;
      }

      const params = new URLSearchParams(window.location.search);
      const oauthError = params.get("error");
      const oauthErrorDesc = params.get("error_description");
      if (oauthError) {
        if (active) {
          setErrorMessage(
            oauthErrorDesc ||
              (uiLanguage === "id"
                ? "Proses masuk dengan Google dibatalkan atau gagal."
                : "Google sign-in was cancelled or failed.")
          );
        }
        return;
      }

      const code = params.get("code");
      if (code) {
        // Check if Supabase auto-exchanged the code already
        const { data: existing } = await supabase.auth.getSession();
        if (existing.session) {
          window.localStorage.setItem("brandrail:last_active_at", String(Date.now()));
          window.sessionStorage.removeItem("brandrail:session_expired");
          if (active) router.replace("/overview");
          return;
        }

        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) {
          // Double-check session in case exchange ran concurrently
          const { data: retry } = await supabase.auth.getSession();
          if (retry.session) {
            window.localStorage.setItem("brandrail:last_active_at", String(Date.now()));
            window.sessionStorage.removeItem("brandrail:session_expired");
            if (active) router.replace("/overview");
            return;
          }
          if (active) {
            setErrorMessage(error.message);
          }
          return;
        }

        window.localStorage.setItem("brandrail:last_active_at", String(Date.now()));
        window.sessionStorage.removeItem("brandrail:session_expired");
        if (active) {
          router.replace("/overview");
        }
        return;
      }

      // Fallback for implicit hash fragment or already-active session
      const { data } = await supabase.auth.getSession();
      if (data.session) {
        window.localStorage.setItem("brandrail:last_active_at", String(Date.now()));
        window.sessionStorage.removeItem("brandrail:session_expired");
        if (active) router.replace("/overview");
        return;
      }

      if (active) {
        setErrorMessage(
          uiLanguage === "id"
            ? "Sesi login Google tidak ditemukan. Silakan coba masuk lagi."
            : "No Google sign-in session was found. Please try signing in again."
        );
      }
    };

    void finishAuth();

    return () => {
      active = false;
    };
  }, [router, uiLanguage]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-4 text-ink">
      <div className="w-full max-w-sm rounded-2xl border border-hairline bg-white p-7 text-center shadow-[0_18px_48px_rgba(15,23,42,0.06)]">
        <div className="mx-auto flex items-center justify-center gap-2">
          <BrandMark className="h-6 w-6" />
          <span className="text-[15px] font-semibold tracking-tight text-ink">
            BrandRail
          </span>
        </div>

        {errorMessage ? (
          <div className="mt-6 space-y-4">
            <div className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-700">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-base font-semibold text-ink">
                {uiLanguage === "id"
                  ? "Gagal masuk dengan Google"
                  : "Google sign-in failed"}
              </h1>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">
                {errorMessage}
              </p>
            </div>
            <Link
              href="/login"
              className="inline-flex h-10 w-full items-center justify-center rounded-full bg-rail px-4 text-xs font-semibold text-white transition hover:bg-rail-hover"
            >
              {uiLanguage === "id" ? "Kembali ke halaman masuk" : "Back to sign in"}
            </Link>
          </div>
        ) : (
          <div className="mt-6 space-y-3">
            <Loader2
              className="mx-auto h-6 w-6 animate-spin text-rail"
              aria-hidden="true"
            />
            <h1 className="text-sm font-semibold text-ink">
              {uiLanguage === "id"
                ? "Menyambungkan akun Google Anda..."
                : "Completing Google sign-in..."}
            </h1>
            <p className="text-xs text-muted">
              {uiLanguage === "id"
                ? "Anda akan diarahkan ke workspace sebentar lagi."
                : "You will be redirected to your workspace shortly."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
