"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AlertTriangle, Check, Crown, Lock, LogOut, PanelLeft, Search, User, X } from "lucide-react";
import { useBrandRail } from "@/context/brandrail-context";
import { NewBrandModal } from "@/components/modals/new-brand-modal";
import { GoogleIcon, UpgradeModal } from "@/components/modals/upgrade-modal";
import { BrandMark } from "./brand-mark";
import { Sidebar } from "./sidebar";

export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [globalQuery, setGlobalQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const {
    activeBrand,
    displayBrandName,
    brandGlossaryTerms,
    brandKeyMessages,
    brandForbiddenWords,
    openUpgradeModal,
    isHydrated,
    isGuest,
    isPro,
    uiLanguage,
    setUiLanguage,
    t,
    authSession,
    authError,
    loginWithGoogle,
    logout,
  } = useBrandRail();

  const isPublicPage =
    pathname === "/" ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/auth");
  const isGuestAllowedRoute =
    pathname === "/overview" ||
    pathname.startsWith("/brand-dna") ||
    pathname.startsWith("/studio") ||
    pathname.startsWith("/profile");
  const isGuestBlockedRoute = isGuest && !isGuestAllowedRoute;

  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const searchBoxRef = useRef<HTMLDivElement>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  // Enforce login screen before entering dashboard
  useEffect(() => {
    if (!isHydrated || isPublicPage) return;
    if (!authSession) {
      router.replace("/login");
    }
  }, [isHydrated, isPublicPage, authSession, router]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        menuTriggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  useEffect(() => {
    if (!searchFocused) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        searchBoxRef.current &&
        !searchBoxRef.current.contains(e.target as Node)
      ) {
        setSearchFocused(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [searchFocused]);

  useEffect(() => {
    if (!profileMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(e.target as Node)
      ) {
        setProfileMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setProfileMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [profileMenuOpen]);

  const searchResults = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    if (!q || isGuest) return [];

    const results: Array<{
      id: string;
      label: string;
      category: string;
      href: string;
    }> = [];

    for (const g of brandGlossaryTerms) {
      if (
        g.preferredTerm.toLowerCase().includes(q) ||
        g.avoidedTerm.toLowerCase().includes(q)
      ) {
        results.push({
          id: g.id,
          label: `${g.preferredTerm} (avoid: ${g.avoidedTerm})`,
          category: "Glossary",
          href: "/glossary",
        });
      }
    }
    for (const m of brandKeyMessages) {
      if (
        m.title.toLowerCase().includes(q) ||
        m.detail.toLowerCase().includes(q)
      ) {
        results.push({
          id: m.id,
          label: m.title,
          category: "Key Message",
          href: "/glossary",
        });
      }
    }
    for (const f of brandForbiddenWords) {
      if (f.term.toLowerCase().includes(q)) {
        results.push({
          id: f.id,
          label: f.term,
          category: "Forbidden",
          href: "/glossary",
        });
      }
    }
    for (const p of activeBrand.voicePillars) {
      if (p.title.toLowerCase().includes(q)) {
        results.push({
          id: p.id,
          label: p.title,
          category: "Voice Pillar",
          href: "/brand-dna",
        });
      }
    }

    return results.slice(0, 6);
  }, [
    globalQuery,
    isGuest,
    brandGlossaryTerms,
    brandKeyMessages,
    brandForbiddenWords,
    activeBrand.voicePillars,
  ]);

  const closeMobile = () => {
    setMobileOpen(false);
    menuTriggerRef.current?.focus();
  };

  const currentSection =
    pathname === "/overview"
      ? t.nav.overview
      : pathname.startsWith("/profile")
      ? t.profile.title
      : pathname.startsWith("/glossary")
      ? t.nav.glossary
      : pathname.startsWith("/checker")
      ? t.nav.checker
      : pathname.startsWith("/calendar")
      ? t.nav.calendar
      : pathname.startsWith("/studio")
      ? t.nav.studio
      : t.nav.brandDna;

  const accountInitials = (authSession?.name?.trim() || "G")
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

  if (isPublicPage) {
    return <>{children}</>;
  }

  // Avoid flashing workspace UI while redirecting unauthenticated visitors to /login
  if (!isHydrated || !authSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas text-ink">
        <p className="text-sm text-muted">Loading workspace...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <a
        href="#workspace-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-rail focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      {/* Spacious 56px Editorial CMS Header */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-hairline bg-white px-4 sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            ref={menuTriggerRef}
            type="button"
            onClick={() => {
              if (window.innerWidth < 1024) {
                setMobileOpen((v) => !v);
              } else {
                setSidebarOpen((v) => !v);
              }
            }}
            aria-label="Toggle navigation sidebar"
            aria-expanded={sidebarOpen}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted transition hover:bg-subtle hover:text-ink"
          >
            <PanelLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <Link
            href="/overview"
            className="flex shrink-0 items-center gap-2.5 rounded-lg px-1 py-1"
          >
            <BrandMark className="h-6 w-6" />
            <span className="text-[15px] font-semibold tracking-tight text-ink">
              BrandRail
            </span>
          </Link>

          <span aria-hidden="true" className="hidden text-control md:inline">
            /
          </span>
          <span className="hidden truncate text-[13px] text-muted md:inline">
            {displayBrandName}
          </span>
          <span aria-hidden="true" className="hidden text-control lg:inline">
            /
          </span>
          <span className="hidden truncate text-[13px] font-medium text-ink lg:inline">
            {currentSection}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          {!isGuest && (
            <div
              ref={searchBoxRef}
              className="relative hidden w-64 sm:block lg:w-80"
            >
              <label htmlFor="global-cms-search" className="sr-only">
                Search glossary, pillars, and guardrails
              </label>
              <Search
                className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted"
                aria-hidden="true"
              />
              <input
                id="global-cms-search"
                type="search"
                value={globalQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => setGlobalQuery(e.target.value)}
                placeholder={t.header.searchPlaceholder(displayBrandName)}
                className="h-9 w-full rounded-lg border border-hairline bg-subtle pl-9 pr-8 text-[13px] text-ink placeholder:text-muted transition focus:border-rail focus:bg-white"
              />
              {globalQuery && (
                <button
                  type="button"
                  onClick={() => setGlobalQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2 top-2 inline-flex h-5 w-5 items-center justify-center rounded text-muted hover:bg-segment hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}

              {searchFocused && globalQuery.trim() && (
                <div className="absolute left-0 right-0 top-full z-40 mt-1.5 rounded-xl border border-hairline bg-white py-1.5 shadow-lg">
                  {searchResults.length === 0 ? (
                    <div className="px-3.5 py-2.5 text-xs text-muted">
                      {t.header.noSearchMatch(globalQuery)}
                    </div>
                  ) : (
                    searchResults.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setSearchFocused(false);
                          setGlobalQuery("");
                          router.push(item.href);
                        }}
                        className="flex w-full items-center justify-between px-3.5 py-2 text-left text-[13px] text-ink hover:bg-subtle"
                      >
                        <span className="truncate font-medium">
                          {item.label}
                        </span>
                        <span className="ml-2 shrink-0 rounded-full bg-subtle px-2 py-0.5 text-[11px] text-muted">
                          {item.category}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          )}

          {isGuest ? (
            <button
              type="button"
              onClick={() => openUpgradeModal("guest_limit")}
              className="hidden h-9 items-center rounded-lg border border-amber-200 bg-amber-50 px-3 text-xs font-semibold text-amber-900 transition hover:bg-amber-100 sm:inline-flex"
            >
              {t.header.guest}
            </button>
          ) : !isPro ? (
            <button
              type="button"
              onClick={() => openUpgradeModal("general")}
              className="hidden h-9 items-center rounded-lg border border-rail-border bg-rail-soft px-3 text-xs font-semibold text-rail-ink transition hover:bg-rail-border/60 sm:inline-flex"
            >
              {t.header.free}
            </button>
          ) : null}

          <div
            role="group"
            aria-label="Interface language"
            className="inline-flex h-9 shrink-0 items-center rounded-lg border border-hairline bg-subtle p-0.5"
          >
            <button
              type="button"
              onClick={() => setUiLanguage("id")}
              aria-pressed={uiLanguage === "id"}
              className={`h-full rounded-md px-2.5 text-xs font-semibold transition ${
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
              className={`h-full rounded-md px-2.5 text-xs font-semibold transition ${
                uiLanguage === "en"
                  ? "bg-white text-ink shadow-sm"
                  : "text-muted hover:text-ink"
              }`}
            >
              EN
            </button>
          </div>

          <div ref={profileMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setProfileMenuOpen((v) => !v)}
              aria-haspopup="menu"
              aria-expanded={profileMenuOpen}
              aria-label="Account and profile menu"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-rail text-xs font-semibold text-white transition hover:bg-rail-hover"
            >
              {authSession.avatarUrl ? (
                <img
                  src={authSession.avatarUrl}
                  alt={authSession.name}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                accountInitials
              )}
            </button>

            {profileMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 top-full z-40 mt-2 w-60 rounded-xl border border-hairline bg-white py-1.5 shadow-lg"
              >
                <div className="border-b border-hairline px-3.5 py-2.5">
                  <div className="truncate text-xs font-semibold text-ink">
                    {authSession.name}
                  </div>
                  <div className="mt-0.5 truncate text-[11px] text-muted">
                    {authSession.email || t.header.guest}
                  </div>
                </div>

                <div className="py-1">
                  <Link
                    href="/profile"
                    role="menuitem"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-ink transition hover:bg-subtle"
                  >
                    <User className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                    {t.profile.menuLabel}
                  </Link>

                  {isGuest ? (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        void loginWithGoogle();
                      }}
                      className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-rail-ink transition hover:bg-rail-soft"
                    >
                      <GoogleIcon className="h-3.5 w-3.5" />
                      {t.login.googleBtn}
                    </button>
                  ) : !isPro ? (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        openUpgradeModal("general");
                      }}
                      className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-rail-ink transition hover:bg-rail-soft"
                    >
                      <Crown className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.nav.upgrade}
                    </button>
                  ) : null}
                </div>

                <div className="border-t border-hairline pt-1">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      logout();
                      router.push("/login");
                    }}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-red-700 transition hover:bg-red-50"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.profile.signOut}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        {sidebarOpen && (
          <div className="hidden lg:sticky lg:top-14 lg:block lg:h-[calc(100vh-3.5rem)] lg:w-64 lg:shrink-0">
            <Sidebar />
          </div>
        )}

        {mobileOpen && (
          <div
            className="fixed inset-0 z-40 flex lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Workspace navigation menu"
          >
            <div
              className="fixed inset-0 bg-ink/30"
              onClick={closeMobile}
            />
            <div className="relative z-10 h-full w-64 max-w-[84vw]">
              <Sidebar
                onNavigate={() => setMobileOpen(false)}
                onClose={closeMobile}
              />
            </div>
          </div>
        )}

        <main
          id="workspace-main"
          className="min-w-0 flex-1 bg-canvas px-4 py-7 sm:px-8 lg:px-10"
        >
          <div className="mx-auto w-full max-w-6xl">
            {isGuestBlockedRoute ? (
              <div className="mx-auto max-w-xl rounded-2xl border border-hairline bg-white p-7 shadow-sm sm:p-8">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900">
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.guestGate.badge}
                </div>
                <h1 className="mt-4 text-xl font-semibold tracking-tight text-ink">
                  {t.guestGate.title(currentSection)}
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {t.guestGate.subtitle}
                </p>

                <div className="mt-5 rounded-xl border border-hairline bg-canvas p-4">
                  <div className="text-xs font-semibold text-ink">
                    {t.guestGate.unlockListTitle}
                  </div>
                  <ul className="mt-2.5 space-y-1.5 text-xs text-muted">
                    {t.login.googlePerks.map((perk) => (
                      <li key={perk} className="flex items-start gap-2">
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rail"
                          aria-hidden="true"
                        />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => void loginWithGoogle()}
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-rail px-4 text-sm font-semibold text-white transition hover:bg-rail-hover"
                  >
                    <GoogleIcon className="h-4 w-4 rounded-full bg-white p-0.5" />
                    {t.guestGate.googleCta}
                  </button>
                  <Link
                    href="/brand-dna"
                    className="inline-flex h-10 items-center rounded-xl border border-hairline bg-white px-4 text-xs font-medium text-ink transition hover:bg-subtle"
                  >
                    {t.guestGate.backToDna}
                  </Link>
                  <Link
                    href="/studio"
                    className="inline-flex h-10 items-center rounded-xl border border-hairline bg-white px-4 text-xs font-medium text-ink transition hover:bg-subtle"
                  >
                    {t.guestGate.goToStudio}
                  </Link>
                </div>

                {authError && (
                  <div
                    role="alert"
                    className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs leading-relaxed text-red-800"
                  >
                    <AlertTriangle
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-700"
                      aria-hidden="true"
                    />
                    <span>{authError}</span>
                  </div>
                )}
              </div>
            ) : (
              children
            )}
          </div>
        </main>
      </div>

      <UpgradeModal />
      <NewBrandModal />
    </div>
  );
}
