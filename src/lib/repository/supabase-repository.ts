import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { BrandProfile, WorkspaceState } from "@/types/brandrail";
import { LocalStorageRepository } from "./local-repository";
import { BrandRailRepository } from "./types";

/**
 * Supabase repository implementation with automatic localStorage cache/fallback
 * when tables are uninitialized or user session is not yet authenticated.
 */
export class SupabaseRepository implements BrandRailRepository {
  readonly mode = "supabase" as const;
  private client: SupabaseClient;
  private localCache = new LocalStorageRepository();

  constructor(url: string, anonKey: string) {
    this.client =
      typeof window !== "undefined"
        ? getSupabaseBrowserClient() ?? createClient(url, anonKey)
        : createClient(url, anonKey);
  }

  async loadState(): Promise<WorkspaceState> {
    try {
      const { data: brandRows, error: brandErr } = await this.client
        .from("brand_profiles")
        .select("*")
        .order("created_at", { ascending: true });

      if (brandErr || !brandRows || brandRows.length === 0) {
        return this.localCache.loadState();
      }

      const [glossaryRes, messagesRes, forbiddenRes, workspaceRes] =
        await Promise.all([
          this.client.from("glossary_terms").select("*"),
          this.client.from("key_messages").select("*"),
          this.client.from("forbidden_words").select("*"),
          this.client.from("workspaces").select("*").limit(1).maybeSingle(),
        ]);

      const brands: BrandProfile[] = brandRows.map((row) => ({
        id: row.id,
        name: row.name,
        description: row.description,
        targetAudience: row.target_audience,
        primaryLanguage: row.primary_language === "en" ? "en" : "id",
        archetypeId: row.archetype_id ?? null,
        voiceDimensions: row.voice_dimensions,
        voicePillars: row.voice_pillars ?? [],
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      }));

      const localFallback = await this.localCache.loadState();

      return {
        plan: workspaceRes.data?.plan === "pro" ? "pro" : localFallback.plan,
        generationsUsed:
          workspaceRes.data?.generations_used ?? localFallback.generationsUsed,
        generationsLimit:
          workspaceRes.data?.generations_limit ?? localFallback.generationsLimit,
        activeBrandId:
          brands.some((b) => b.id === localFallback.activeBrandId)
            ? localFallback.activeBrandId
            : brands[0].id,
        brands,
        glossaryTerms: (glossaryRes.data ?? []).map((g) => ({
          id: g.id,
          brandId: g.brand_id,
          preferredTerm: g.preferred_term,
          avoidedTerm: g.avoided_term,
          contextNote: g.context_note,
          createdAt: g.created_at,
        })),
        keyMessages: (messagesRes.data ?? []).map((m) => ({
          id: m.id,
          brandId: m.brand_id,
          title: m.title,
          detail: m.detail,
          createdAt: m.created_at,
        })),
        forbiddenWords: (forbiddenRes.data ?? []).map((f) => ({
          id: f.id,
          brandId: f.brand_id,
          term: f.term,
          reason: f.reason,
          createdAt: f.created_at,
        })),
        generatedHistory: localFallback.generatedHistory,
      };
    } catch {
      return this.localCache.loadState();
    }
  }

  async saveState(state: WorkspaceState): Promise<void> {
    // Always keep local cache warm for instant hydration
    await this.localCache.saveState(state);

    try {
      for (const brand of state.brands) {
        await this.client.from("brand_profiles").upsert({
          id: brand.id,
          name: brand.name,
          description: brand.description,
          target_audience: brand.targetAudience,
          primary_language: brand.primaryLanguage,
          archetype_id: brand.archetypeId,
          voice_dimensions: brand.voiceDimensions,
          voice_pillars: brand.voicePillars,
          updated_at: brand.updatedAt,
        });
      }
    } catch {
      // Silently fallback to local cache if remote RLS or network rejects anonymous writes
    }
  }

  async resetDemoData(): Promise<WorkspaceState> {
    return this.localCache.resetDemoData();
  }
}
