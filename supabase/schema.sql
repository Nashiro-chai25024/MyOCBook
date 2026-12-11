-- MyOCBook 用 Supabase テーブル定義および RLS（行レベルセキュリティ）設定
-- Supabase ダッシュボードの SQL Editor に貼り付けて実行してください。

create table if not exists public.worlds (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  summary text not null default '',
  main_colors jsonb not null default '[]'::jsonb,
  sub_colors jsonb not null default '[]'::jsonb,
  custom_fields jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists worlds_user_id_idx on public.worlds (user_id);

alter table public.worlds enable row level security;

create policy "worlds_select_own"
  on public.worlds for select
  using (auth.uid() = user_id);

create policy "worlds_insert_own"
  on public.worlds for insert
  with check (auth.uid() = user_id);

create policy "worlds_update_own"
  on public.worlds for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "worlds_delete_own"
  on public.worlds for delete
  using (auth.uid() = user_id);

create table if not exists public.characters (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  name_kana text not null default '',
  world_id text references public.worlds(id) on delete set null,
  birthday text not null default '',
  age text not null default '',
  gender text not null default '',
  motif text not null default '',
  motif_items jsonb not null default '[]'::jsonb,
  main_colors jsonb not null default '[]'::jsonb,
  sub_colors jsonb not null default '[]'::jsonb,
  custom_fields jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists characters_user_id_idx on public.characters (user_id);

alter table public.characters enable row level security;

create policy "characters_select_own"
  on public.characters for select
  using (auth.uid() = user_id);

create policy "characters_insert_own"
  on public.characters for insert
  with check (auth.uid() = user_id);

create policy "characters_update_own"
  on public.characters for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "characters_delete_own"
  on public.characters for delete
  using (auth.uid() = user_id);
