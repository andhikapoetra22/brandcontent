"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, KeyRound, ShieldCheck, X } from "lucide-react";
import { useBrandRail } from "@/context/brandrail-context";

export function ApiKeyModal() {
  const {
    apiKeyModalOpen,
    closeApiKeyModal,
    geminiApiKey,
    setGeminiApiKey,
    hasServerEnvKey,
  } = useBrandRail();

  const [inputKey, setInputKey] = useState(geminiApiKey);

  useEffect(() => {
    if (apiKeyModalOpen) {
      setInputKey(geminiApiKey);
    }
  }, [apiKeyModalOpen, geminiApiKey]);

  useEffect(() => {
    if (!apiKeyModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeApiKeyModal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [apiKeyModalOpen, closeApiKeyModal]);

  if (!apiKeyModalOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setGeminiApiKey(inputKey);
    closeApiKeyModal();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="api-key-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeApiKeyModal();
      }}
    >
      <div className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-hairline bg-surface shadow-xl">
        <div className="flex items-center justify-between border-b border-hairline px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-ink" aria-hidden="true" />
            <h2 id="api-key-modal-title" className="text-base font-semibold text-ink">
              Konfigurasi Google Gemini API
            </h2>
          </div>
          <button
            type="button"
            onClick={closeApiKeyModal}
            aria-label="Close API key modal"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-muted hover:bg-gray-100 hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4 p-5 sm:p-6">
          {hasServerEnvKey && (
            <div className="flex items-start gap-2 rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-xs text-emerald-900">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Environment variable server (<code className="font-mono">GEMINI_API_KEY</code>)
                sudah terdeteksi. Anda dapat membiarkan kolom di bawah kosong atau
                menimpanya untuk sesi browser ini.
              </span>
            </div>
          )}

          <div>
            <label
              htmlFor="gemini-api-key-input"
              className="mb-1.5 block text-xs font-medium text-ink"
            >
              Gemini API Key (<code className="font-mono">gemini-4-hydrogen</code>)
            </label>
            <input
              id="gemini-api-key-input"
              type="password"
              value={inputKey}
              onChange={(e) => setInputKey(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full rounded-lg border border-control bg-white px-3 py-2.5 font-mono text-sm text-ink transition focus:border-ink"
            />
            <p className="mt-2 text-xs leading-relaxed text-muted">
              Disimpan lokal di browser (<code className="font-mono">localStorage</code>)
              dan dikirim hanya saat memanggil route API Gemini. Untuk produksi,
              tambahkan <code className="font-mono">GEMINI_API_KEY</code> di file{" "}
              <code className="font-mono">.env.local</code>.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-hairline bg-canvas px-3 py-2.5 text-xs text-muted">
            <ShieldCheck className="h-4 w-4 shrink-0 text-ink" aria-hidden="true" />
            <span>
              Instant Live Preview pada modul Brand DNA tetap bekerja 0ms tanpa API key.
            </span>
          </div>

          <div className="flex items-center justify-between pt-2">
            {geminiApiKey ? (
              <button
                type="button"
                onClick={() => {
                  setInputKey("");
                  setGeminiApiKey("");
                }}
                className="min-h-[44px] px-1 text-xs font-medium text-red-700 hover:underline"
              >
                Hapus key tersimpan
              </button>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={closeApiKeyModal}
                className="min-h-[44px] rounded-lg border border-control px-3.5 py-2 text-xs font-medium text-ink hover:bg-gray-50"
              >
                Tutup
              </button>
              <button
                type="submit"
                className="min-h-[44px] rounded-lg bg-ink px-4 py-2 text-xs font-medium text-white hover:bg-gray-800 active:bg-black"
              >
                Simpan Key
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
