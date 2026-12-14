import { LocalStorageRepository } from "./local-repository";
import { SupabaseRepository } from "./supabase-repository";
import { BrandRailRepository } from "./types";

let cachedRepository: BrandRailRepository | null = null;

export function getBrandRailRepository(): BrandRailRepository {
  if (cachedRepository) return cachedRepository;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (supabaseUrl && supabaseAnonKey) {
    cachedRepository = new SupabaseRepository(supabaseUrl, supabaseAnonKey);
  } else {
    cachedRepository = new LocalStorageRepository();
  }

  return cachedRepository;
}
