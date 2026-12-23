import { createClient, SupabaseClient, User } from "@supabase/supabase-js";
import { INITIAL_WORKSPACE_STATE } from "@/lib/seed-data";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  ArchetypeId,
  BrandProfile,
  ContentFormat,
  ContentStatus,
  CopyLanguage,
  FREE_TIER_LIMITS,
  GeneratedContent,
  GeneratedPayload,
  OutputLanguage,
  UserPersona,
  VoiceDimensions,
  VoicePillar,
  WorkspaceState,
} from "@/types/brandrail";
import { LocalStorageRepository } from "./local-repository";
import { BrandRailRepository } from "./types";

const SYNC_DEBOUNCE_MS = 450;

function cloneInitialState(): WorkspaceState {
  return JSON.parse(JSON.stringify(INITIAL_WORKSPACE_STATE)) as WorkspaceState;
}

function normalizeOutputLanguage(val: unknown): OutputLanguage {
  if (val === "en" || val === "both") return val;
  return "id";
}

function normalizeCopyLanguage(val: unknown): CopyLanguage {
  return val === "en" ? "en" : "id";
}

function normalizeStatus(val: unknown): ContentStatus {
  if (val === "scheduled" || val === "published") return val;
  return "draft";
}

function hasMeaningfulLocalDraft(state: WorkspaceState): boolean {
  const hasNamedBrand = state.brands.some(
    (b) =>
      b.name.trim().length > 0 ||
      b.description.trim().length > 0 ||
      b.voicePillars.length > 0
  );
  return (
    hasNamedBrand ||
    state.glossaryTerms.length > 0 ||
    state.keyMessages.length > 0 ||
    state.forbiddenWords.length > 0 ||
    state.generatedHistory.length > 0
  );
}

/**
 * Full multi-tenant Supabase repository for signed-in Google users.
 * - Authenticated users automatically load from & sync to Supabase Postgres (with RLS).
 * - Guest users stay purely in localStorage with zero remote writes.
 * - First-time Google users who drafted content in Guest mode have their draft migrated automatically.
 */
export class SupabaseRepository implements BrandRailRepository {
  readonly mode = "supabase" as const;
  private client: SupabaseClient;
  private localCache = new LocalStorageRepository();

  private debounceTimer: ReturnType<typeof setTimeout> | null = null;
  private isFlushing = false;
  private pendingState: WorkspaceState | null = null;

  constructor(url: string, anonKey: string) {
    this.client =
      typeof window !== "undefined"
        ? getSupabaseBrowserClient() ?? createClient(url, anonKey)
        : createClient(url, anonKey);
  }

  private async getAuthenticatedUser(): Promise<User | null> {
    try {
      const { data, error } = await this.client.auth.getUser();
      if (error || !data.user) return null;
      return data.user;
    } catch {
      return null;
    }
  }

  async loadState(): Promise<WorkspaceState> {
    const user = await this.getAuthenticatedUser();
    if (!user) {
      return this.localCache.loadState();
    }

    try {
      const [
        profileRes,
        brandsRes,
        glossaryRes,
        messagesRes,
        forbiddenRes,
        contentsRes,
      ] = await Promise.all([
        this.client
          .from("user_profiles")
          .select("*")
          .eq("user_id", user.id)
          .maybeSingle(),
        this.client
          .from("brand_profiles")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: true }),
        this.client
          .from("glossary_terms")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: true }),
        this.client
          .from("key_messages")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: true }),
        this.client
          .from("forbidden_words")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: true }),
        this.client
          .from("generated_contents")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false }),
      ]);

      const profile = profileRes.data;
      const brandRows = brandsRes.data ?? [];

      // First-time Google user: bootstrap user_profiles + migrate any Guest draft
      if (!profile && brandRows.length === 0) {
        const localDraft = await this.localCache.loadState();
        const initial: WorkspaceState = hasMeaningfulLocalDraft(localDraft)
          ? {
              ...localDraft,
              plan: "free",
              generationsLimit: FREE_TIER_LIMITS.maxMonthlyGenerations,
            }
          : cloneInitialState();

        await this.bootstrapNewUser(user, initial);
        await this.localCache.saveState(initial);
        return initial;
      }

      // Sync latest Google profile metadata silently
      const meta = user.user_metadata ?? {};
      const fullName =
        (meta.full_name as string | undefined) ||
        (meta.name as string | undefined) ||
        profile?.full_name ||
        user.email?.split("@")[0] ||
        null;
      const avatarUrl =
        (meta.avatar_url as string | undefined) ||
        (meta.picture as string | undefined) ||
        profile?.avatar_url ||
        null;

      if (!profile) {
        await this.client.from("user_profiles").insert({
          user_id: user.id,
          email: user.email ?? null,
          full_name: fullName,
          avatar_url: avatarUrl,
          plan: "free",
          generations_used: 0,
          generations_limit: FREE_TIER_LIMITS.maxMonthlyGenerations,
          active_brand_id: brandRows[0]?.id ?? "brand-1",
        });
      }

      const fallbackBrand = cloneInitialState().brands[0];
      const brands: BrandProfile[] =
        brandRows.length > 0
          ? brandRows.map((row) => ({
              id: String(row.id),
              name: String(row.name ?? ""),
              description: String(row.description ?? ""),
              targetAudience: String(row.target_audience ?? ""),
              userPersona: (row.user_persona as UserPersona | null) ?? undefined,
              primaryLanguage: normalizeOutputLanguage(row.primary_language),
              archetypeId: (row.archetype_id as ArchetypeId | null) ?? null,
              voiceDimensions: (row.voice_dimensions as VoiceDimensions) ?? {
                formality: 3,
                humor: 3,
                enthusiasm: 3,
                directness: 3,
              },
              voicePillars: Array.isArray(row.voice_pillars)
                ? (row.voice_pillars as VoicePillar[])
                : [],
              createdAt: String(row.created_at),
              updatedAt: String(row.updated_at),
            }))
          : [fallbackBrand];

      const activeBrandId =
        profile?.active_brand_id &&
        brands.some((b) => b.id === profile.active_brand_id)
          ? String(profile.active_brand_id)
          : brands[0].id;

      const hydrated: WorkspaceState = {
        plan: profile?.plan === "pro" ? "pro" : "free",
        generationsUsed:
          typeof profile?.generations_used === "number"
            ? profile.generations_used
            : 0,
        guestGenerationsUsed: 0,
        generationsLimit:
          typeof profile?.generations_limit === "number"
            ? profile.generations_limit
            : FREE_TIER_LIMITS.maxMonthlyGenerations,
        activeBrandId,
        brands,
        glossaryTerms: (glossaryRes.data ?? []).map((g) => ({
          id: String(g.id),
          brandId: String(g.brand_id),
          preferredTerm: String(g.preferred_term),
          avoidedTerm: String(g.avoided_term),
          contextNote: String(g.context_note ?? ""),
          language: normalizeCopyLanguage(g.language),
          createdAt: String(g.created_at),
        })),
        keyMessages: (messagesRes.data ?? []).map((m) => ({
          id: String(m.id),
          brandId: String(m.brand_id),
          title: String(m.title),
          detail: String(m.detail),
          language: normalizeCopyLanguage(m.language),
          createdAt: String(m.created_at),
        })),
        forbiddenWords: (forbiddenRes.data ?? []).map((f) => ({
          id: String(f.id),
          brandId: String(f.brand_id),
          term: String(f.term),
          reason: String(f.reason ?? ""),
          language: normalizeCopyLanguage(f.language),
          createdAt: String(f.created_at),
        })),
        generatedHistory: (contentsRes.data ?? []).map((c): GeneratedContent => ({
          id: String(c.id),
          brandId: String(c.brand_id),
          format: c.format as ContentFormat,
          brief: String(c.brief ?? ""),
          injectedMessageIds: Array.isArray(c.injected_message_ids)
            ? (c.injected_message_ids as string[])
            : [],
          payload: c.payload as GeneratedPayload,
          scheduledDate: c.scheduled_date ? String(c.scheduled_date) : undefined,
          status: normalizeStatus(c.status),
          channel: c.channel ? String(c.channel) : "Instagram",
          language: normalizeCopyLanguage(c.language),
          createdAt: String(c.created_at),
        })),
      };

      // If brandRows was empty (e.g., profile existed without brands), persist fallback brand
      if (brandRows.length === 0) {
        await this.flushStateToSupabase(user, hydrated);
      }

      await this.localCache.saveState(hydrated);
      return hydrated;
    } catch {
      return this.localCache.loadState();
    }
  }

  private async bootstrapNewUser(
    user: User,
    state: WorkspaceState
  ): Promise<void> {
    const meta = user.user_metadata ?? {};
    const fullName =
      (meta.full_name as string | undefined) ||
      (meta.name as string | undefined) ||
      user.email?.split("@")[0] ||
      null;
    const avatarUrl =
      (meta.avatar_url as string | undefined) ||
      (meta.picture as string | undefined) ||
      null;

    await this.client.from("user_profiles").insert({
      user_id: user.id,
      email: user.email ?? null,
      full_name: fullName,
      avatar_url: avatarUrl,
      plan: "free",
      generations_used: state.generationsUsed ?? 0,
      generations_limit: FREE_TIER_LIMITS.maxMonthlyGenerations,
      active_brand_id: state.activeBrandId,
    });

    await this.flushStateToSupabase(user, state);
  }

  async saveState(state: WorkspaceState): Promise<void> {
    // Keep local cache immediately warm for instant UX
    await this.localCache.saveState(state);

    // Debounce and serialize remote writes so rapid typing never races
    this.pendingState = state;
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
    }

    this.debounceTimer = setTimeout(() => {
      this.debounceTimer = null;
      void this.drainSyncQueue();
    }, SYNC_DEBOUNCE_MS);
  }

  private async drainSyncQueue(): Promise<void> {
    if (this.isFlushing || !this.pendingState) return;
    this.isFlushing = true;

    try {
      while (this.pendingState) {
        const snapshot = this.pendingState;
        this.pendingState = null;

        const user = await this.getAuthenticatedUser();
        if (!user) {
          // Guest or signed-out user: skip remote writes
          break;
        }

        await this.flushStateToSupabase(user, snapshot);
      }
    } catch {
      // Keep localStorage intact if network is temporarily offline
    } finally {
      this.isFlushing = false;
    }
  }

  private async flushStateToSupabase(
    user: User,
    state: WorkspaceState
  ): Promise<void> {
    const userId = user.id;
    const meta = user.user_metadata ?? {};
    const fullName =
      (meta.full_name as string | undefined) ||
      (meta.name as string | undefined) ||
      user.email?.split("@")[0] ||
      null;
    const avatarUrl =
      (meta.avatar_url as string | undefined) ||
      (meta.picture as string | undefined) ||
      null;

    // 1. Update allowed profile fields (never touches protected plan/generations_limit)
    await this.client
      .from("user_profiles")
      .update({
        email: user.email ?? null,
        full_name: fullName,
        avatar_url: avatarUrl,
        generations_used: state.generationsUsed,
        active_brand_id: state.activeBrandId,
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", userId);

    // 2. Upsert brand_profiles first (parent of foreign keys)
    if (state.brands.length > 0) {
      await this.client.from("brand_profiles").upsert(
        state.brands.map((brand) => ({
          user_id: userId,
          id: brand.id,
          name: brand.name,
          description: brand.description,
          target_audience: brand.targetAudience,
          user_persona: brand.userPersona ?? null,
          primary_language: brand.primaryLanguage,
          archetype_id: brand.archetypeId,
          voice_dimensions: brand.voiceDimensions,
          voice_pillars: brand.voicePillars,
          created_at: brand.createdAt,
          updated_at: brand.updatedAt,
        })),
        { onConflict: "user_id,id" }
      );
    }

    const validBrandIds = new Set(state.brands.map((b) => b.id));

    // 3. Upsert child collections in parallel
    const glossaryRows = state.glossaryTerms
      .filter((g) => validBrandIds.has(g.brandId))
      .map((g) => ({
        user_id: userId,
        id: g.id,
        brand_id: g.brandId,
        preferred_term: g.preferredTerm,
        avoided_term: g.avoidedTerm,
        context_note: g.contextNote,
        language: g.language ?? "id",
        created_at: g.createdAt,
      }));

    const messageRows = state.keyMessages
      .filter((m) => validBrandIds.has(m.brandId))
      .map((m) => ({
        user_id: userId,
        id: m.id,
        brand_id: m.brandId,
        title: m.title,
        detail: m.detail,
        language: m.language ?? "id",
        created_at: m.createdAt,
      }));

    const forbiddenRows = state.forbiddenWords
      .filter((f) => validBrandIds.has(f.brandId))
      .map((f) => ({
        user_id: userId,
        id: f.id,
        brand_id: f.brandId,
        term: f.term,
        reason: f.reason,
        language: f.language ?? "id",
        created_at: f.createdAt,
      }));

    const contentRows = state.generatedHistory
      .filter((c) => validBrandIds.has(c.brandId))
      .map((c) => ({
        user_id: userId,
        id: c.id,
        brand_id: c.brandId,
        format: c.format,
        brief: c.brief,
        injected_message_ids: c.injectedMessageIds,
        payload: c.payload,
        scheduled_date: c.scheduledDate ?? null,
        status: c.status ?? "draft",
        channel: c.channel ?? "Instagram",
        language: c.language ?? "id",
        created_at: c.createdAt,
      }));

    await Promise.all([
      glossaryRows.length > 0
        ? this.client
            .from("glossary_terms")
            .upsert(glossaryRows, { onConflict: "user_id,id" })
        : Promise.resolve(),
      messageRows.length > 0
        ? this.client
            .from("key_messages")
            .upsert(messageRows, { onConflict: "user_id,id" })
        : Promise.resolve(),
      forbiddenRows.length > 0
        ? this.client
            .from("forbidden_words")
            .upsert(forbiddenRows, { onConflict: "user_id,id" })
        : Promise.resolve(),
      contentRows.length > 0
        ? this.client
            .from("generated_contents")
            .upsert(contentRows, { onConflict: "user_id,id" })
        : Promise.resolve(),
    ]);

    // 4. Sync deletions cleanly across all tables for this user
    await Promise.all([
      this.pruneRemovedRows(
        "glossary_terms",
        userId,
        new Set(glossaryRows.map((r) => r.id))
      ),
      this.pruneRemovedRows(
        "key_messages",
        userId,
        new Set(messageRows.map((r) => r.id))
      ),
      this.pruneRemovedRows(
        "forbidden_words",
        userId,
        new Set(forbiddenRows.map((r) => r.id))
      ),
      this.pruneRemovedRows(
        "generated_contents",
        userId,
        new Set(contentRows.map((r) => r.id))
      ),
      this.pruneRemovedRows(
        "brand_profiles",
        userId,
        validBrandIds
      ),
    ]);
  }

  private async pruneRemovedRows(
    table:
      | "brand_profiles"
      | "glossary_terms"
      | "key_messages"
      | "forbidden_words"
      | "generated_contents",
    userId: string,
    keepIds: Set<string>
  ): Promise<void> {
    const { data: existingRows } = await this.client
      .from(table)
      .select("id")
      .eq("user_id", userId);

    if (!existingRows || existingRows.length === 0) return;

    const toDelete = existingRows
      .map((r) => String(r.id))
      .filter((id) => !keepIds.has(id));

    if (toDelete.length === 0) return;

    await this.client
      .from(table)
      .delete()
      .eq("user_id", userId)
      .in("id", toDelete);
  }

  async resetDemoData(): Promise<WorkspaceState> {
    const seeded = cloneInitialState();
    await this.localCache.saveState(seeded);
    return seeded;
  }
}
