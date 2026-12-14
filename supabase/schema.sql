-- BrandRail Supabase Schema (PostgreSQL + RLS)
-- Optional: If NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are not set,
-- BrandRail automatically uses its localStorage repository with pre-seeded demo data.

create extension if not exists "pgcrypto";

create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  plan text not null default 'free' check (plan in ('free', 'pro')),
  generations_used integer not null default 3,
  generations_limit integer not null default 10,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.brand_profiles (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid references public.workspaces(id) on delete cascade,
  name text not null,
  description text not null,
  target_audience text not null,
  primary_language text not null default 'id' check (primary_language in ('id', 'en')),
  archetype_id text,
  voice_dimensions jsonb not null default '{"formality":3,"humor":3,"enthusiasm":3,"directness":3}'::jsonb,
  voice_pillars jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.glossary_terms (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references public.brand_profiles(id) on delete cascade,
  preferred_term text not null,
  avoided_term text not null,
  context_note text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.key_messages (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references public.brand_profiles(id) on delete cascade,
  title text not null,
  detail text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.forbidden_words (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references public.brand_profiles(id) on delete cascade,
  term text not null,
  reason text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.generated_contents (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references public.brand_profiles(id) on delete cascade,
  format text not null check (format in ('video_script', 'carousel', 'single_post')),
  brief text not null,
  injected_message_ids jsonb not null default '[]'::jsonb,
  payload jsonb not null,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security
alter table public.workspaces enable row level security;
alter table public.brand_profiles enable row level security;
alter table public.glossary_terms enable row level security;
alter table public.key_messages enable row level security;
alter table public.forbidden_words enable row level security;
alter table public.generated_contents enable row level security;
