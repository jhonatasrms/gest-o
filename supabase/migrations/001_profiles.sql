-- ============================================================
-- Migration 001: Schema inicial do WohtechPDV
-- Execute no Supabase: Dashboard > SQL Editor > New Query
-- ============================================================

-- Habilitar UUID
create extension if not exists "uuid-ossp";

-- ──────────────────────────────────────────────────────────
-- PERFIS DE USUÁRIO (vinculados ao auth.users do Supabase)
-- ──────────────────────────────────────────────────────────
create table if not exists public.profiles (
  id          uuid references auth.users(id) on delete cascade primary key,
  nome        text,
  email       text,
  loja        text default 'Wohtech',
  avatar_url  text,
  plano       text default 'gratuito' check (plano in ('gratuito','pro','enterprise')),
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

-- RLS: cada usuário vê/edita apenas o próprio perfil
alter table public.profiles enable row level security;

create policy "Usuário vê próprio perfil"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Usuário edita próprio perfil"
  on public.profiles for update
  using (auth.uid() = id);

-- Trigger: cria perfil automaticamente ao cadastrar usuário
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, nome)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'nome', split_part(new.email,'@',1))
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Trigger: atualiza updated_at
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.set_updated_at();
