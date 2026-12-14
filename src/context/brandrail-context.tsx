"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { DICTIONARIES, UiDictionary, UiLanguage } from "@/lib/i18n";
import { getBrandRailRepository } from "@/lib/repository";
import { PersistenceMode } from "@/lib/repository/types";
import { INITIAL_WORKSPACE_STATE } from "@/lib/seed-data";
import {
  BrandProfile,
  CopyLanguage,
  FREE_TIER_LIMITS,
  ForbiddenWord,
  GeneratedContent,
  GlossaryTerm,
  KeyMessage,
  OutputLanguage,
  WorkspaceState,
} from "@/types/brandrail";

const API_KEY_STORAGE_KEY = "brandrail:gemini_api_key";
const UI_LANG_STORAGE_KEY = "brandrail:ui_language";
const AUTH_SESSION_STORAGE_KEY = "brandrail:auth_session";

export interface AuthSession {
  mode: "guest" | "user";
  name: string;
  email?: string;
}

export type UpgradeReason =
  | "brand_limit"
  | "generation_quota"
  | "rule_limit"
  | "general";

interface BrandRailContextValue {
  state: WorkspaceState;
  isHydrated: boolean;
  persistenceMode: PersistenceMode;
  activeBrand: BrandProfile;
  brandGlossaryTerms: GlossaryTerm[];
  brandKeyMessages: KeyMessage[];
  brandForbiddenWords: ForbiddenWord[];
  brandHistory: GeneratedContent[];
  totalRulesCount: number;
  remainingGenerations: number;
  canCreateBrand: boolean;
  canAddRule: boolean;
  canGenerateContent: boolean;
  // UI Language (EN / ID)
  uiLanguage: UiLanguage;
  setUiLanguage: (lang: UiLanguage) => void;
  t: UiDictionary;
  // Auth session (Guest / Email)
  authSession: AuthSession | null;
  loginAsGuest: () => void;
  loginWithEmail: (email: string, name?: string) => void;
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
  const [uiLanguage, setUiLanguageState] = useState<UiLanguage>("en");
  const [authSession, setAuthSession] = useState<AuthSession | null>(null);

  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [upgradeReason, setUpgradeReason] = useState<UpgradeReason>("general");
  const [newBrandModalOpen, setNewBrandModalOpen] = useState(false);
  const [apiKeyModalOpen, setApiKeyModalOpen] = useState(false);

  useEffect(() => {
    let active = true;

    repository.loadState().then((loaded) => {
      if (!active) return;
      setState(loaded);
      setIsHydrated(true);
    });

    if (typeof window !== "undefined") {
      const savedKey = window.localStorage.getItem(API_KEY_STORAGE_KEY) ?? "";
      setGeminiApiKeyState(savedKey);
      const savedLang = window.localStorage.getItem(UI_LANG_STORAGE_KEY);
      if (savedLang === "id" || savedLang === "en") {
        setUiLanguageState(savedLang);
      }
      const savedAuth = window.localStorage.getItem(AUTH_SESSION_STORAGE_KEY);
      if (savedAuth) {
        try {
          const parsed = JSON.parse(savedAuth) as AuthSession;
          if (parsed && (parsed.mode === "guest" || parsed.mode === "user")) {
            setAuthSession(parsed);
          }
        } catch {
          // Ignore malformed session
        }
      }
    }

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

  const loginAsGuest = useCallback(() => {
    const session: AuthSession = { mode: "guest", name: "Guest" };
    setAuthSession(session);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(
        AUTH_SESSION_STORAGE_KEY,
        JSON.stringify(session)
      );
    }
  }, []);

  const loginWithEmail = useCallback((email: string, name?: string) => {
    const cleanEmail = email.trim();
    const displayName =
      name?.trim() || cleanEmail.split("@")[0] || "Workspace User";
    const session: AuthSession = {
      mode: "user",
      name: displayName,
      email: cleanEmail,
    };
    setAuthSession(session);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(
        AUTH_SESSION_STORAGE_KEY,
        JSON.stringify(session)
      );
    }
  }, []);

  const logout = useCallback(() => {
    setAuthSession(null);
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(AUTH_SESSION_STORAGE_KEY);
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

  const remainingGenerations = Math.max(
    0,
    state.generationsLimit - state.generationsUsed
  );

  const canCreateBrand =
    state.plan === "pro" || state.brands.length < FREE_TIER_LIMITS.maxBrands;

  const canAddRule =
    state.plan === "pro" || totalRulesCount < FREE_TIER_LIMITS.maxRulesTotal;

  const canGenerateContent = state.plan === "pro" || remainingGenerations > 0;

  const openUpgradeModal = useCallback((reason: UpgradeReason = "general") => {
    setUpgradeReason(reason);
    setUpgradeModalOpen(true);
  }, []);

  const closeUpgradeModal = useCallback(() => setUpgradeModalOpen(false), []);

  const openNewBrandModal = useCallback(() => {
    if (!canCreateBrand) {
      openUpgradeModal("brand_limit");
      return;
    }
    setNewBrandModalOpen(true);
  }, [canCreateBrand, openUpgradeModal]);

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
        archetypeId: "trusted_expert",
        voiceDimensions: {
          formality: 3,
          humor: 2,
          enthusiasm: 3,
          directness: 3,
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
    [canCreateBrand, commitState, openUpgradeModal]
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
      if (!canAddRule) {
        openUpgradeModal("rule_limit");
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
    [activeBrand.id, canAddRule, commitState, openUpgradeModal]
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
      if (!canAddRule) {
        openUpgradeModal("rule_limit");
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
    [activeBrand.id, canAddRule, commitState, openUpgradeModal]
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
      if (!canAddRule) {
        openUpgradeModal("rule_limit");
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
    [activeBrand.id, canAddRule, commitState, openUpgradeModal]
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
      commitState((prev) => ({
        ...prev,
        generationsUsed:
          prev.plan === "free"
            ? Math.min(prev.generationsLimit, prev.generationsUsed + 1)
            : prev.generationsUsed,
        generatedHistory: [item, ...prev.generatedHistory].slice(0, 100),
      }));
    },
    [commitState]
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
    commitState((prev) => ({
      ...prev,
      plan: "pro",
    }));
    setUpgradeModalOpen(false);
  }, [commitState]);

  const resetDemoWorkspace = useCallback(async () => {
    const fresh = await repository.resetDemoData();
    setState(fresh);
  }, [repository]);

  const value: BrandRailContextValue = {
    state,
    isHydrated,
    persistenceMode: repository.mode,
    activeBrand,
    brandGlossaryTerms,
    brandKeyMessages,
    brandForbiddenWords,
    brandHistory,
    totalRulesCount,
    remainingGenerations,
    canCreateBrand,
    canAddRule,
    canGenerateContent,
    uiLanguage,
    setUiLanguage,
    t,
    authSession,
    loginAsGuest,
    loginWithEmail,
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
