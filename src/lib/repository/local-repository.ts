import { INITIAL_WORKSPACE_STATE } from "@/lib/seed-data";
import { WorkspaceState } from "@/types/brandrail";
import { BrandRailRepository } from "./types";

const STORAGE_KEY = "brandrail:workspace:v1";

function cloneInitialState(): WorkspaceState {
  return JSON.parse(JSON.stringify(INITIAL_WORKSPACE_STATE)) as WorkspaceState;
}

export class LocalStorageRepository implements BrandRailRepository {
  readonly mode = "local" as const;

  async loadState(): Promise<WorkspaceState> {
    if (typeof window === "undefined") {
      return cloneInitialState();
    }

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seeded = cloneInitialState();
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
        return seeded;
      }
      const parsed = JSON.parse(raw) as Partial<WorkspaceState>;
      const fallback = cloneInitialState();

      // Hydrate missing fields safely so schema updates never break local state
      const legacyArchetypeMap: Record<string, string> = {
        witty_neighbor: "sincerity",
        empathetic_guide: "sincerity",
        trusted_expert: "competence",
        bold_challenger: "excitement",
      };

      const rawBrands =
        Array.isArray(parsed.brands) && parsed.brands.length > 0
          ? parsed.brands
          : fallback.brands;

      const brands = rawBrands.map((brand) => {
        const mappedArchetype =
          brand.archetypeId && legacyArchetypeMap[brand.archetypeId]
            ? legacyArchetypeMap[brand.archetypeId]
            : brand.archetypeId;
        const defaultPersona =
          brand.id === fallback.brands[0].id
            ? fallback.brands[0].userPersona
            : undefined;
        return {
          ...brand,
          archetypeId: mappedArchetype as typeof brand.archetypeId,
          userPersona: brand.userPersona ?? defaultPersona,
        };
      });

      const activeBrandId =
        parsed.activeBrandId && brands.some((b) => b.id === parsed.activeBrandId)
          ? parsed.activeBrandId
          : brands[0].id;

      return {
        plan: parsed.plan === "pro" ? "pro" : "free",
        generationsUsed:
          typeof parsed.generationsUsed === "number"
            ? parsed.generationsUsed
            : fallback.generationsUsed,
        generationsLimit:
          typeof parsed.generationsLimit === "number"
            ? parsed.generationsLimit
            : fallback.generationsLimit,
        activeBrandId,
        brands,
        glossaryTerms: Array.isArray(parsed.glossaryTerms)
          ? parsed.glossaryTerms
          : fallback.glossaryTerms,
        keyMessages: Array.isArray(parsed.keyMessages)
          ? parsed.keyMessages
          : fallback.keyMessages,
        forbiddenWords: Array.isArray(parsed.forbiddenWords)
          ? parsed.forbiddenWords
          : fallback.forbiddenWords,
        generatedHistory: Array.isArray(parsed.generatedHistory)
          ? parsed.generatedHistory
          : fallback.generatedHistory,
      };
    } catch {
      const seeded = cloneInitialState();
      return seeded;
    }
  }

  async saveState(state: WorkspaceState): Promise<void> {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in private browsing modes
    }
  }

  async resetDemoData(): Promise<WorkspaceState> {
    const seeded = cloneInitialState();
    await this.saveState(seeded);
    return seeded;
  }
}
