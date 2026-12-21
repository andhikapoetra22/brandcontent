import { LocalStorageRepository } from "./local-repository";
import { SupabaseRepository } from "./supabase-repository";
import { BrandRailRepository } from "./types";

let cachedRepository: BrandRailRepository | null = null;

export function getBrandRailRepository(): BrandRailRepository {
  if (cachedRepository) return cachedRepository;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (supabaseUrl && supabaseKey) {
    cachedRepository = new SupabaseRepository(supabaseUrl, supabaseKey);
  } else {
    cachedRepository = new LocalStorageRepository();
  }

  return cachedRepository;
}
