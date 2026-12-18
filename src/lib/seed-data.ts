import { FREE_TIER_LIMITS, WorkspaceState } from "@/types/brandrail";

export const DEFAULT_BRAND_ID = "brand-workspace-01";

export const INITIAL_WORKSPACE_STATE: WorkspaceState = {
  plan: "free",
  generationsUsed: 0,
  guestGenerationsUsed: 0,
  generationsLimit: FREE_TIER_LIMITS.maxMonthlyGenerations,
  activeBrandId: DEFAULT_BRAND_ID,
  brands: [
    {
      id: DEFAULT_BRAND_ID,
      name: "",
      description: "",
      targetAudience: "",
      userPersona: {
        personaName: "",
        roleOrSegment: "",
        ageRange: "",
        location: "",
        goals: [],
        painPoints: [],
        preferredChannels: [],
        decisionTriggers: "",
      },
      primaryLanguage: "id",
      archetypeId: null,
      voiceDimensions: {
        formality: 3,
        humor: 2,
        enthusiasm: 3,
        directness: 2,
      },
      voicePillars: [],
      createdAt: "2026-12-01T00:00:00.000Z",
      updatedAt: "2026-12-01T00:00:00.000Z",
    },
  ],
  glossaryTerms: [],
  keyMessages: [],
  forbiddenWords: [],
  generatedHistory: [],
};
