import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization") ?? "";
    const token = authHeader.replace(/^Bearer\s+/i, "").trim();

    if (!token) {
      return NextResponse.json(
        { error: "Missing Authorization Bearer token." },
        { status: 401, headers: CORS_HEADERS }
      );
    }

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
    const publicKey =
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

    if (!url || !publicKey) {
      return NextResponse.json(
        { error: "Supabase is not configured on this server." },
        { status: 503, headers: CORS_HEADERS }
      );
    }

    // Scoped client using caller's JWT so Postgres RLS strictly isolates rows
    const supabase = createClient(url, publicKey, {
      global: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const { data: userData, error: userErr } = await supabase.auth.getUser(token);
    if (userErr || !userData.user) {
      return NextResponse.json(
        { error: "Session expired or invalid token. Copy a fresh sync token from BrandRail Profile." },
        { status: 401, headers: CORS_HEADERS }
      );
    }

    const userId = userData.user.id;
    const [profileRes, brandsRes, glossaryRes, forbiddenRes] =
      await Promise.all([
        supabase
          .from("user_profiles")
          .select("plan, active_brand_id, full_name, email")
          .eq("user_id", userId)
          .maybeSingle(),
        supabase
          .from("brand_profiles")
          .select("*")
          .eq("user_id", userId)
          .order("created_at", { ascending: true }),
        supabase
          .from("glossary_terms")
          .select("*")
          .eq("user_id", userId)
          .order("created_at", { ascending: true }),
        supabase
          .from("forbidden_words")
          .select("*")
          .eq("user_id", userId)
          .order("created_at", { ascending: true }),
      ]);

    const brands = (brandsRes.data ?? []).map((row) => ({
      id: String(row.id),
      name: String(row.name ?? ""),
      description: String(row.description ?? ""),
      targetAudience: String(row.target_audience ?? ""),
      userPersona: row.user_persona ?? undefined,
      primaryLanguage: row.primary_language ?? "id",
      archetypeId: row.archetype_id ?? null,
      voiceDimensions: row.voice_dimensions ?? {
        formality: 3,
        humor: 3,
        enthusiasm: 3,
        directness: 3,
      },
      voicePillars: Array.isArray(row.voice_pillars) ? row.voice_pillars : [],
      createdAt: String(row.created_at),
      updatedAt: String(row.updated_at),
    }));

    const glossaryTerms = (glossaryRes.data ?? []).map((g) => ({
      id: String(g.id),
      brandId: String(g.brand_id),
      preferredTerm: String(g.preferred_term),
      avoidedTerm: String(g.avoided_term),
      contextNote: String(g.context_note ?? ""),
      language: g.language === "en" ? "en" : "id",
      createdAt: String(g.created_at),
    }));

    const forbiddenWords = (forbiddenRes.data ?? []).map((f) => ({
      id: String(f.id),
      brandId: String(f.brand_id),
      term: String(f.term),
      reason: String(f.reason ?? ""),
      language: f.language === "en" ? "en" : "id",
      createdAt: String(f.created_at),
    }));

    return NextResponse.json(
      {
        user: {
          email: userData.user.email ?? profileRes.data?.email ?? "",
          name:
            profileRes.data?.full_name ??
            (userData.user.user_metadata?.full_name as string | undefined) ??
            userData.user.email ??
            "BrandRail User",
          plan: profileRes.data?.plan === "pro" ? "pro" : "free",
        },
        activeBrandId: profileRes.data?.active_brand_id ?? brands[0]?.id ?? null,
        brands,
        glossaryTerms,
        forbiddenWords,
      },
      { headers: CORS_HEADERS }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to sync BrandRail workspace.";
    return NextResponse.json(
      { error: message },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
