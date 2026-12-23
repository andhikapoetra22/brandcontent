-- BrandRail Multi-Tenant Workspace Schema (PostgreSQL + RLS)
-- Applied to Supabase project: brandrail

create table if not exists public.user_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  plan text not null default 'free' check (plan in ('free', 'pro')),
  generations_used integer not null default 0 check (generations_used >= 0),
  generations_limit integer not null default 5 check (generations_limit > 0),
  active_brand_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.brand_profiles (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  name text not null default '',
  description text not null default '',
  target_audience text not null default '',
  user_persona jsonb,
  primary_language text not null default 'id' check (primary_language in ('id', 'en', 'both')),
  archetype_id text,
  voice_dimensions jsonb not null default '{"formality":3,"humor":3,"enthusiasm":3,"directness":3}'::jsonb,
  voice_pillars jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create table if not exists public.glossary_terms (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  brand_id text not null,
  preferred_term text not null,
  avoided_term text not null,
  context_note text not null default '',
  language text not null default 'id' check (language in ('id', 'en')),
  created_at timestamptz not null default now(),
  primary key (user_id, id),
  foreign key (user_id, brand_id) references public.brand_profiles(user_id, id) on delete cascade
);

create table if not exists public.key_messages (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  brand_id text not null,
  title text not null,
  detail text not null,
  language text not null default 'id' check (language in ('id', 'en')),
  created_at timestamptz not null default now(),
  primary key (user_id, id),
  foreign key (user_id, brand_id) references public.brand_profiles(user_id, id) on delete cascade
);

create table if not exists public.forbidden_words (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  brand_id text not null,
  term text not null,
  reason text not null default '',
  language text not null default 'id' check (language in ('id', 'en')),
  created_at timestamptz not null default now(),
  primary key (user_id, id),
  foreign key (user_id, brand_id) references public.brand_profiles(user_id, id) on delete cascade
);

create table if not exists public.generated_contents (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  brand_id text not null,
  format text not null check (format in ('video_script', 'carousel', 'single_post', 'caption')),
  brief text not null default '',
  injected_message_ids jsonb not null default '[]'::jsonb,
  payload jsonb not null,
  scheduled_date text,
  status text not null default 'draft' check (status in ('draft', 'scheduled', 'published')),
  channel text not null default 'Instagram',
  language text not null default 'id' check (language in ('id', 'en')),
  created_at timestamptz not null default now(),
  primary key (user_id, id),
  foreign key (user_id, brand_id) references public.brand_profiles(user_id, id) on delete cascade
);

create index if not exists idx_glossary_terms_user_brand on public.glossary_terms (user_id, brand_id);
create index if not exists idx_key_messages_user_brand on public.key_messages (user_id, brand_id);
create index if not exists idx_forbidden_words_user_brand on public.forbidden_words (user_id, brand_id);
create index if not exists idx_generated_contents_user_brand on public.generated_contents (user_id, brand_id);

-- Explicit role grants (no anonymous access; clients cannot modify plan or generations_limit)
revoke all on public.user_profiles from anon;
revoke all on public.brand_profiles from anon;
revoke all on public.glossary_terms from anon;
revoke all on public.key_messages from anon;
revoke all on public.forbidden_words from anon;
revoke all on public.generated_contents from anon;

revoke all on public.user_profiles from authenticated;
grant select, insert on public.user_profiles to authenticated;
grant update (email, full_name, avatar_url, generations_used, active_brand_id, updated_at) on public.user_profiles to authenticated;

grant select, insert, update, delete on public.brand_profiles to authenticated;
grant select, insert, update, delete on public.glossary_terms to authenticated;
grant select, insert, update, delete on public.key_messages to authenticated;
grant select, insert, update, delete on public.forbidden_words to authenticated;
grant select, insert, update, delete on public.generated_contents to authenticated;

alter table public.user_profiles enable row level security;
alter table public.brand_profiles enable row level security;
alter table public.glossary_terms enable row level security;
alter table public.key_messages enable row level security;
alter table public.forbidden_words enable row level security;
alter table public.generated_contents enable row level security;

create policy "user_profiles_select_own" on public.user_profiles for select to authenticated using ((select auth.uid()) = user_id);
create policy "user_profiles_insert_own" on public.user_profiles for insert to authenticated with check ((select auth.uid()) = user_id and plan = 'free' and generations_limit = 5);
create policy "user_profiles_update_own" on public.user_profiles for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "brand_profiles_select_own" on public.brand_profiles for select to authenticated using ((select auth.uid()) = user_id);
create policy "brand_profiles_insert_own" on public.brand_profiles for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "brand_profiles_update_own" on public.brand_profiles for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "brand_profiles_delete_own" on public.brand_profiles for delete to authenticated using ((select auth.uid()) = user_id);

create policy "glossary_terms_select_own" on public.glossary_terms for select to authenticated using ((select auth.uid()) = user_id);
create policy "glossary_terms_insert_own" on public.glossary_terms for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "glossary_terms_update_own" on public.glossary_terms for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "glossary_terms_delete_own" on public.glossary_terms for delete to authenticated using ((select auth.uid()) = user_id);

create policy "key_messages_select_own" on public.key_messages for select to authenticated using ((select auth.uid()) = user_id);
create policy "key_messages_insert_own" on public.key_messages for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "key_messages_update_own" on public.key_messages for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "key_messages_delete_own" on public.key_messages for delete to authenticated using ((select auth.uid()) = user_id);

create policy "forbidden_words_select_own" on public.forbidden_words for select to authenticated using ((select auth.uid()) = user_id);
create policy "forbidden_words_insert_own" on public.forbidden_words for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "forbidden_words_update_own" on public.forbidden_words for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "forbidden_words_delete_own" on public.forbidden_words for delete to authenticated using ((select auth.uid()) = user_id);

create policy "generated_contents_select_own" on public.generated_contents for select to authenticated using ((select auth.uid()) = user_id);
create policy "generated_contents_insert_own" on public.generated_contents for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "generated_contents_update_own" on public.generated_contents for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "generated_contents_delete_own" on public.generated_contents for delete to authenticated using ((select auth.uid()) = user_id);
