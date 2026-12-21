"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { User as SupabaseUser } from "@supabase/supabase-js";
import { DICTIONARIES, UiDictionary, UiLanguage } from "@/lib/i18n";
import { getBrandRailRepository } from "@/lib/repository";
import { PersistenceMode } from "@/lib/repository/types";
import { INITIAL_WORKSPACE_STATE } from "@/lib/seed-data";
import {
  getSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import {
  BrandProfile,
  CopyLanguage,
  FREE_TIER_LIMITS,
  ForbiddenWord,
  GUEST_TIER_LIMITS,
  GeneratedContent,
  GlossaryTerm,
  KeyMessage,
  OutputLanguage,
  WorkspaceState,
} from "@/types/brandrail";

const API_KEY_STORAGE_KEY = "brandrail:gemini_api_key";
const UI_LANG_STORAGE_KEY = "brandrail:ui_language";
const AUTH_SESSION_STORAGE_KEY = "brandrail:auth_session:v2";

export interface AuthSession {
  mode: "guest" | "google";
  name: string;
  email?: string;
  avatarUrl?: string;
  userId?: string;
}

function mapSupabaseUserToSession(user: SupabaseUser): AuthSession {
  const metadata = user.user_metadata ?? {};
  const fullName =
    (metadata.full_name as string | undefined) ||
    (metadata.name as string | undefined) ||
    user.email?.split("@")[0] ||
    "Google User";
  const avatarUrl =
    (metadata.avatar_url as string | undefined) ||
    (metadata.picture as string | undefined);

  return {
    mode: "google",
    name: fullName,
    email: user.email,
    avatarUrl,
    userId: user.id,
  };
}

export type UpgradeReason =
  | "brand_limit"
  | "pillar_limit"
  | "terminology_limit"
  | "key_message_limit"
  | "forbidden_limit"
  | "generation_quota"
  | "guest_limit"
  | "general";

interface BrandRailContextValue {
  state: WorkspaceState;
  isHydrated: boolean;
  persistenceMode: PersistenceMode;
  activeBrand: BrandProfile;
  displayBrandName: string;
  brandGlossaryTerms: GlossaryTerm[];
  brandKeyMessages: KeyMessage[];
  brandForbiddenWords: ForbiddenWord[];
  brandHistory: GeneratedContent[];
  totalRulesCount: number;
  isGuest: boolean;
  isGoogleUser: boolean;
  isPro: boolean;
  effectiveGenerationsLimit: number;
  effectiveGenerationsUsed: number;
  remainingGenerations: number;
  canCreateBrand: boolean;
  canAddVoicePillar: boolean;
  canAddTerminology: boolean;
  canAddKeyMessage: boolean;
  canAddForbiddenWord: boolean;
  canGenerateContent: boolean;
  // UI Language (ID / EN)
  uiLanguage: UiLanguage;
  setUiLanguage: (lang: UiLanguage) => void;
  t: UiDictionary;
  // Auth session (Guest / Google)
  authSession: AuthSession | null;
  isGoogleAuthConfigured: boolean;
  authError: string | null;
  clearAuthError: () => void;
  loginAsGuest: () => void;
  loginWithGoogle: () => Promise<{ ok: boolean; error?: string }>;
  updateAccountName: (name: string) => void;
  logout: () => void;
  // API Key status
  geminiApiKey: string;
  hasServerEnvKey: boolean;
  hasConfiguredKey: boolean;
  setGeminiApiKey: (key: string) => void;
  // Modals
  upgradeModalOpen: boolean;
  upgradeReason: UpgradeReason;
  openUpgradeModal: (reason?: UpgradeReason) => void;
  closeUpgradeModal: () => void;
  newBrandModalOpen: boolean;
  openNewBrandModal: () => void;
  closeNewBrandModal: () => void;
  apiKeyModalOpen: boolean;
  openApiKeyModal: () => void;
  closeApiKeyModal: () => void;
  // Actions
  switchBrand: (brandId: string) => void;
  createBrand: (input: {
    name: string;
    description: string;
    targetAudience: string;
    primaryLanguage: OutputLanguage;
  }) => boolean;
  updateActiveBrand: (
    patch: Partial<Omit<BrandProfile, "id" | "createdAt">>
  ) => void;
  addGlossaryTerm: (input: {
    preferredTerm: string;
    avoidedTerm: string;
    contextNote: string;
    language?: CopyLanguage;
  }) => boolean;
  updateGlossaryTerm: (
    id: string,
    patch: Partial<Omit<GlossaryTerm, "id" | "brandId" | "createdAt">>
  ) => void;
  deleteGlossaryTerm: (id: string) => void;
  addKeyMessage: (input: {
    title: string;
    detail: string;
    language?: CopyLanguage;
  }) => boolean;
  updateKeyMessage: (
    id: string,
    patch: Partial<Omit<KeyMessage, "id" | "brandId" | "createdAt">>
  ) => void;
  deleteKeyMessage: (id: string) => void;
  addForbiddenWord: (input: {
    term: string;
    reason: string;
    language?: CopyLanguage;
  }) => boolean;
  deleteForbiddenWord: (id: string) => void;
  recordGeneration: (item: GeneratedContent) => void;
  saveGeneratedContent: (item: GeneratedContent) => void;
  updateGeneratedContent: (
    id: string,
    patch: Partial<
      Pick<
        GeneratedContent,
        "scheduledDate" | "status" | "channel" | "payload" | "language"
      >
    >
  ) => void;
  deleteGeneratedContent: (id: string) => void;
  togglePlanDevMode: () => void;
  upgradeToPro: () => void;
  resetDemoWorkspace: () => Promise<void>;
}

const BrandRailContext = createContext<BrandRailContextValue | null>(null);

export function BrandRailProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const repository = useMemo(() => getBrandRailRepository(), []);
  const [state, setState] = useState<WorkspaceState>(INITIAL_WORKSPACE_STATE);
  const [isHydrated, setIsHydrated] = useState(false);

  const [geminiApiKey, setGeminiApiKeyState] = useState("");
  const [hasServerEnvKey, setHasServerEnvKey] = useState(false);
  const [uiLanguage, setUiLanguageState] = useState<UiLanguage>("id");
  const [authSession, setAuthSession] = useState<AuthSession | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const isGoogleAuthConfigured = isSupabaseConfigured();

  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [upgradeReason, setUpgradeReason] = useState<UpgradeReason>("general");
  const [newBrandModalOpen, setNewBrandModalOpen] = useState(false);
  const [apiKeyModalOpen, setApiKeyModalOpen] = useState(false);

  useEffect(() => {
    let active = true;
    const supabase = getSupabaseBrowserClient();

    const init = async () => {
      const loaded = await repository.loadState();
      if (!active) return;
      setState(loaded);

      if (typeof window !== "undefined") {
        const savedKey =
          window.localStorage.getItem(API_KEY_STORAGE_KEY) ?? "";
        setGeminiApiKeyState(savedKey);

        const savedLang = window.localStorage.getItem(UI_LANG_STORAGE_KEY);
        if (savedLang === "id" || savedLang === "en") {
          setUiLanguageState(savedLang);
        }

        let localSession: AuthSession | null = null;
        const savedAuth = window.localStorage.getItem(AUTH_SESSION_STORAGE_KEY);
        if (savedAuth) {
          try {
            const parsed = JSON.parse(savedAuth) as AuthSession;
            if (
              parsed &&
              (parsed.mode === "guest" || parsed.mode === "google")
            ) {
              localSession = parsed;
            }
          } catch {
            // Ignore malformed session
          }
        }

        if (supabase) {
          try {
            const { data } = await supabase.auth.getSession();
            const user = data.session?.user;
            if (active && user) {
              const googleSession = mapSupabaseUserToSession(user);
              setAuthSession(googleSession);
              window.localStorage.setItem(
                AUTH_SESSION_STORAGE_KEY,
                JSON.stringify(googleSession)
              );
            } else if (active && localSession?.mode === "guest") {
              setAuthSession(localSession);
            } else if (active && localSession?.mode === "google") {
              // Supabase session expired or signed out elsewhere
              window.localStorage.removeItem(AUTH_SESSION_STORAGE_KEY);
              setAuthSession(null);
            }
          } catch {
            if (active && localSession?.mode === "guest") {
              setAuthSession(localSession);
            }
          }
        } else if (active && localSession?.mode === "guest") {
          setAuthSession(localSession);
        }
      }

      if (active) setIsHydrated(true);
    };

    void init();

    const authSubscription = supabase
      ? supabase.auth.onAuthStateChange((event, session) => {
          if (!active) return;
          if (session?.user) {
            const googleSession = mapSupabaseUserToSession(session.user);
            setAuthSession(googleSession);
            setAuthError(null);
            setUpgradeModalOpen(false);
            if (typeof window !== "undefined") {
              window.localStorage.setItem(
                AUTH_SESSION_STORAGE_KEY,
                JSON.stringify(googleSession)
              );
            }
          } else if (event === "SIGNED_OUT") {
            setAuthSession((prev) => (prev?.mode === "guest" ? prev : null));
            if (typeof window !== "undefined") {
              const saved = window.localStorage.getItem(
                AUTH_SESSION_STORAGE_KEY
              );
              if (saved && saved.includes('"google"')) {
                window.localStorage.removeItem(AUTH_SESSION_STORAGE_KEY);
              }
            }
          }
        })
      : null;

    fetch("/api/gemini/status")
      .then((res) => res.json())
      .then((data: { hasEnvKey?: boolean }) => {
        if (active && typeof data.hasEnvKey === "boolean") {
          setHasServerEnvKey(data.hasEnvKey);
        }
      })
      .catch(() => {
        // Ignore network errors during initial status check
      });

    return () => {
      active = false;
      authSubscription?.data.subscription.unsubscribe();
    };
  }, [repository]);

  const commitState = useCallback(
    (updater: (prev: WorkspaceState) => WorkspaceState) => {
      setState((prev) => {
        const next = updater(prev);
        void repository.saveState(next);
        return next;
      });
    },
    [repository]
  );

  const setUiLanguage = useCallback((lang: UiLanguage) => {
    setUiLanguageState(lang);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(UI_LANG_STORAGE_KEY, lang);
      document.documentElement.lang = lang;
    }
  }, []);

  const t = useMemo(() => DICTIONARIES[uiLanguage], [uiLanguage]);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  const loginAsGuest = useCallback(() => {
    const session: AuthSession = { mode: "guest", name: "Guest" };
    setAuthError(null);
    setAuthSession(session);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(
        AUTH_SESSION_STORAGE_KEY,
        JSON.stringify(session)
      );
    }
  }, []);

  const loginWithGoogle = useCallback(async (): Promise<{
    ok: boolean;
    error?: string;
  }> => {
    setAuthError(null);

    if (typeof window === "undefined") {
      return { ok: false, error: "Browser environment required." };
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      const msg =
        uiLanguage === "id"
          ? "Login Google belum tersambung. Tambahkan NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY di Vercel atau .env.local."
          : "Google sign-in is not connected yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in Vercel or .env.local.";
      setAuthError(msg);
      return { ok: false, error: msg };
    }

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
          queryParams: {
            prompt: "select_account",
          },
        },
      });

      if (error) {
        setAuthError(error.message);
        return { ok: false, error: error.message };
      }

      return { ok: true };
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : uiLanguage === "id"
            ? "Gagal memulai login Google. Coba lagi."
            : "Could not start Google sign-in. Please try again.";
      setAuthError(msg);
      return { ok: false, error: msg };
    }
  }, [uiLanguage]);

  const updateAccountName = useCallback((name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setAuthSession((prev) => {
      if (!prev) return prev;
      const next: AuthSession = { ...prev, name: trimmed };
      if (typeof window !== "undefined") {
        window.localStorage.setItem(
          AUTH_SESSION_STORAGE_KEY,
          JSON.stringify(next)
        );
      }
      if (prev.mode === "google") {
        const supabase = getSupabaseBrowserClient();
        if (supabase) {
          void supabase.auth.updateUser({
            data: { full_name: trimmed },
          });
        }
      }
      return next;
    });
  }, []);

  const logout = useCallback(() => {
    setAuthError(null);
    setAuthSession(null);
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(AUTH_SESSION_STORAGE_KEY);
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        void supabase.auth.signOut();
      }
    }
  }, []);

  const setGeminiApiKey = useCallback((key: string) => {
    const trimmed = key.trim();
    setGeminiApiKeyState(trimmed);
    if (typeof window !== "undefined") {
      if (trimmed) {
        window.localStorage.setItem(API_KEY_STORAGE_KEY, trimmed);
      } else {
        window.localStorage.removeItem(API_KEY_STORAGE_KEY);
      }
    }
  }, []);

  const activeBrand = useMemo(() => {
    return (
      state.brands.find((b) => b.id === state.activeBrandId) ?? state.brands[0]
    );
  }, [state.brands, state.activeBrandId]);

  const displayBrandName = activeBrand.name.trim() || t.nav.untitledBrand;

  const brandGlossaryTerms = useMemo(
    () => state.glossaryTerms.filter((g) => g.brandId === activeBrand.id),
    [state.glossaryTerms, activeBrand.id]
  );

  const brandKeyMessages = useMemo(
    () => state.keyMessages.filter((m) => m.brandId === activeBrand.id),
    [state.keyMessages, activeBrand.id]
  );

  const brandForbiddenWords = useMemo(
    () => state.forbiddenWords.filter((f) => f.brandId === activeBrand.id),
    [state.forbiddenWords, activeBrand.id]
  );

  const brandHistory = useMemo(
    () => state.generatedHistory.filter((h) => h.brandId === activeBrand.id),
    [state.generatedHistory, activeBrand.id]
  );

  const totalRulesCount =
    brandGlossaryTerms.length +
    brandKeyMessages.length +
    brandForbiddenWords.length;

  const isGuest = authSession?.mode === "guest";
  const isGoogleUser = authSession?.mode === "google";
  const isPro = !isGuest && state.plan === "pro";

  const effectiveGenerationsLimit = isGuest
    ? GUEST_TIER_LIMITS.maxGenerations
    : FREE_TIER_LIMITS.maxMonthlyGenerations;

  const effectiveGenerationsUsed = isGuest
    ? state.guestGenerationsUsed ?? 0
    : state.generationsUsed;

  const remainingGenerations = Math.max(
    0,
    effectiveGenerationsLimit - effectiveGenerationsUsed
  );

  const canCreateBrand =
    isPro || (!isGuest && state.brands.length < FREE_TIER_LIMITS.maxBrands);

  const canAddVoicePillar =
    isPro || activeBrand.voicePillars.length < FREE_TIER_LIMITS.maxVoicePillars;

  const canAddTerminology =
    isPro ||
    (!isGuest && brandGlossaryTerms.length < FREE_TIER_LIMITS.maxTerminology);

  const canAddKeyMessage =
    isPro ||
    (!isGuest && brandKeyMessages.length < FREE_TIER_LIMITS.maxKeyMessages);

  const canAddForbiddenWord =
    isPro ||
    (!isGuest &&
      brandForbiddenWords.length < FREE_TIER_LIMITS.maxForbiddenWords);

  const canGenerateContent = isPro || remainingGenerations > 0;

  const openUpgradeModal = useCallback((reason: UpgradeReason = "general") => {
    setUpgradeReason(reason);
    setUpgradeModalOpen(true);
  }, []);

  const closeUpgradeModal = useCallback(() => setUpgradeModalOpen(false), []);

  const openNewBrandModal = useCallback(() => {
    if (isGuest) {
      openUpgradeModal("guest_limit");
      return;
    }
    if (!canCreateBrand) {
      openUpgradeModal("brand_limit");
      return;
    }
    setNewBrandModalOpen(true);
  }, [isGuest, canCreateBrand, openUpgradeModal]);

  const closeNewBrandModal = useCallback(() => setNewBrandModalOpen(false), []);
  const openApiKeyModal = useCallback(() => setApiKeyModalOpen(true), []);
  const closeApiKeyModal = useCallback(() => setApiKeyModalOpen(false), []);

  const switchBrand = useCallback(
    (brandId: string) => {
      commitState((prev) => ({
        ...prev,
        activeBrandId: brandId,
      }));
    },
    [commitState]
  );

  const createBrand = useCallback(
    (input: {
      name: string;
      description: string;
      targetAudience: string;
      primaryLanguage: OutputLanguage;
    }) => {
      if (isGuest) {
        openUpgradeModal("guest_limit");
        return false;
      }
      if (!canCreateBrand) {
        openUpgradeModal("brand_limit");
        return false;
      }

      const now = new Date().toISOString();
      const newBrand: BrandProfile = {
        id: `brand-${Date.now()}`,
        name: input.name.trim(),
        description: input.description.trim(),
        targetAudience: input.targetAudience.trim(),
        primaryLanguage: input.primaryLanguage,
        archetypeId: null,
        voiceDimensions: {
          formality: 3,
          humor: 2,
          enthusiasm: 3,
          directness: 2,
        },
        voicePillars: [],
        createdAt: now,
        updatedAt: now,
      };

      commitState((prev) => ({
        ...prev,
        brands: [...prev.brands, newBrand],
        activeBrandId: newBrand.id,
      }));
      setNewBrandModalOpen(false);
      return true;
    },
    [isGuest, canCreateBrand, commitState, openUpgradeModal]
  );

  const updateActiveBrand = useCallback(
    (patch: Partial<Omit<BrandProfile, "id" | "createdAt">>) => {
      const now = new Date().toISOString();
      commitState((prev) => ({
        ...prev,
        brands: prev.brands.map((brand) =>
          brand.id === prev.activeBrandId
            ? { ...brand, ...patch, updatedAt: now }
            : brand
        ),
      }));
    },
    [commitState]
  );

  const addGlossaryTerm = useCallback(
    (input: {
      preferredTerm: string;
      avoidedTerm: string;
      contextNote: string;
      language?: CopyLanguage;
    }) => {
      if (isGuest) {
        openUpgradeModal("guest_limit");
        return false;
      }
      if (!canAddTerminology) {
        openUpgradeModal("terminology_limit");
        return false;
      }
      const item: GlossaryTerm = {
        id: `gloss-${Date.now()}`,
        brandId: activeBrand.id,
        preferredTerm: input.preferredTerm.trim(),
        avoidedTerm: input.avoidedTerm.trim(),
        contextNote: input.contextNote.trim(),
        language: input.language,
        createdAt: new Date().toISOString(),
      };
      commitState((prev) => ({
        ...prev,
        glossaryTerms: [item, ...prev.glossaryTerms],
      }));
      return true;
    },
    [activeBrand.id, isGuest, canAddTerminology, commitState, openUpgradeModal]
  );

  const updateGlossaryTerm = useCallback(
    (
      id: string,
      patch: Partial<Omit<GlossaryTerm, "id" | "brandId" | "createdAt">>
    ) => {
      commitState((prev) => ({
        ...prev,
        glossaryTerms: prev.glossaryTerms.map((item) =>
          item.id === id ? { ...item, ...patch } : item
        ),
      }));
    },
    [commitState]
  );

  const deleteGlossaryTerm = useCallback(
    (id: string) => {
      commitState((prev) => ({
        ...prev,
        glossaryTerms: prev.glossaryTerms.filter((item) => item.id !== id),
      }));
    },
    [commitState]
  );

  const addKeyMessage = useCallback(
    (input: { title: string; detail: string; language?: CopyLanguage }) => {
      if (isGuest) {
        openUpgradeModal("guest_limit");
        return false;
      }
      if (!canAddKeyMessage) {
        openUpgradeModal("key_message_limit");
        return false;
      }
      const item: KeyMessage = {
        id: `msg-${Date.now()}`,
        brandId: activeBrand.id,
        title: input.title.trim(),
        detail: input.detail.trim(),
        language: input.language,
        createdAt: new Date().toISOString(),
      };
      commitState((prev) => ({
        ...prev,
        keyMessages: [item, ...prev.keyMessages],
      }));
      return true;
    },
    [activeBrand.id, isGuest, canAddKeyMessage, commitState, openUpgradeModal]
  );

  const updateKeyMessage = useCallback(
    (
      id: string,
      patch: Partial<Omit<KeyMessage, "id" | "brandId" | "createdAt">>
    ) => {
      commitState((prev) => ({
        ...prev,
        keyMessages: prev.keyMessages.map((item) =>
          item.id === id ? { ...item, ...patch } : item
        ),
      }));
    },
    [commitState]
  );

  const deleteKeyMessage = useCallback(
    (id: string) => {
      commitState((prev) => ({
        ...prev,
        keyMessages: prev.keyMessages.filter((item) => item.id !== id),
      }));
    },
    [commitState]
  );

  const addForbiddenWord = useCallback(
    (input: { term: string; reason: string; language?: CopyLanguage }) => {
      if (isGuest) {
        openUpgradeModal("guest_limit");
        return false;
      }
      if (!canAddForbiddenWord) {
        openUpgradeModal("forbidden_limit");
        return false;
      }
      const item: ForbiddenWord = {
        id: `forb-${Date.now()}`,
        brandId: activeBrand.id,
        term: input.term.trim(),
        reason: input.reason.trim(),
        language: input.language,
        createdAt: new Date().toISOString(),
      };
      commitState((prev) => ({
        ...prev,
        forbiddenWords: [item, ...prev.forbiddenWords],
      }));
      return true;
    },
    [activeBrand.id, isGuest, canAddForbiddenWord, commitState, openUpgradeModal]
  );

  const deleteForbiddenWord = useCallback(
    (id: string) => {
      commitState((prev) => ({
        ...prev,
        forbiddenWords: prev.forbiddenWords.filter((item) => item.id !== id),
      }));
    },
    [commitState]
  );

  const recordGeneration = useCallback(
    (item: GeneratedContent) => {
      commitState((prev) => {
        if (isGuest) {
          const nextGuestUsed = Math.min(
            GUEST_TIER_LIMITS.maxGenerations,
            (prev.guestGenerationsUsed ?? 0) + 1
          );
          return {
            ...prev,
            guestGenerationsUsed: nextGuestUsed,
            generatedHistory: [item, ...prev.generatedHistory].slice(0, 100),
          };
        }

        return {
          ...prev,
          generationsUsed:
            prev.plan === "free"
              ? Math.min(
                  FREE_TIER_LIMITS.maxMonthlyGenerations,
                  prev.generationsUsed + 1
                )
              : prev.generationsUsed,
          generatedHistory: [item, ...prev.generatedHistory].slice(0, 100),
        };
      });
    },
    [commitState, isGuest]
  );

  const saveGeneratedContent = useCallback(
    (item: GeneratedContent) => {
      commitState((prev) => {
        const exists = prev.generatedHistory.some((h) => h.id === item.id);
        const nextHistory = exists
          ? prev.generatedHistory.map((h) => (h.id === item.id ? item : h))
          : [item, ...prev.generatedHistory];
        return {
          ...prev,
          generatedHistory: nextHistory.slice(0, 100),
        };
      });
    },
    [commitState]
  );

  const updateGeneratedContent = useCallback(
    (
      id: string,
      patch: Partial<
        Pick<
          GeneratedContent,
          "scheduledDate" | "status" | "channel" | "payload" | "language"
        >
      >
    ) => {
      commitState((prev) => ({
        ...prev,
        generatedHistory: prev.generatedHistory.map((item) =>
          item.id === id ? { ...item, ...patch } : item
        ),
      }));
    },
    [commitState]
  );

  const deleteGeneratedContent = useCallback(
    (id: string) => {
      commitState((prev) => ({
        ...prev,
        generatedHistory: prev.generatedHistory.filter(
          (item) => item.id !== id
        ),
      }));
    },
    [commitState]
  );

  const togglePlanDevMode = useCallback(() => {
    commitState((prev) => ({
      ...prev,
      plan: prev.plan === "free" ? "pro" : "free",
    }));
  }, [commitState]);

  const upgradeToPro = useCallback(() => {
    if (isGuest) {
      void loginWithGoogle();
    }
    commitState((prev) => ({
      ...prev,
      plan: "pro",
    }));
    setUpgradeModalOpen(false);
  }, [commitState, isGuest, loginWithGoogle]);

  const resetDemoWorkspace = useCallback(async () => {
    const fresh = await repository.resetDemoData();
    setState(fresh);
  }, [repository]);

  const value: BrandRailContextValue = {
    state,
    isHydrated,
    persistenceMode: repository.mode,
    activeBrand,
    displayBrandName,
    brandGlossaryTerms,
    brandKeyMessages,
    brandForbiddenWords,
    brandHistory,
    totalRulesCount,
    isGuest,
    isGoogleUser,
    isPro,
    effectiveGenerationsLimit,
    effectiveGenerationsUsed,
    remainingGenerations,
    canCreateBrand,
    canAddVoicePillar,
    canAddTerminology,
    canAddKeyMessage,
    canAddForbiddenWord,
    canGenerateContent,
    uiLanguage,
    setUiLanguage,
    t,
    authSession,
    isGoogleAuthConfigured,
    authError,
    clearAuthError,
    loginAsGuest,
    loginWithGoogle,
    updateAccountName,
    logout,
    geminiApiKey,
    hasServerEnvKey,
    hasConfiguredKey: hasServerEnvKey || Boolean(geminiApiKey),
    setGeminiApiKey,
    upgradeModalOpen,
    upgradeReason,
    openUpgradeModal,
    closeUpgradeModal,
    newBrandModalOpen,
    openNewBrandModal,
    closeNewBrandModal,
    apiKeyModalOpen,
    openApiKeyModal,
    closeApiKeyModal,
    switchBrand,
    createBrand,
    updateActiveBrand,
    addGlossaryTerm,
    updateGlossaryTerm,
    deleteGlossaryTerm,
    addKeyMessage,
    updateKeyMessage,
    deleteKeyMessage,
    addForbiddenWord,
    deleteForbiddenWord,
    recordGeneration,
    saveGeneratedContent,
    updateGeneratedContent,
    deleteGeneratedContent,
    togglePlanDevMode,
    upgradeToPro,
    resetDemoWorkspace,
  };

  return (
    <BrandRailContext.Provider value={value}>
      {children}
    </BrandRailContext.Provider>
  );
}

export function useBrandRail(): BrandRailContextValue {
  const ctx = useContext(BrandRailContext);
  if (!ctx) {
    throw new Error("useBrandRail must be used within BrandRailProvider");
  }
  return ctx;
}
