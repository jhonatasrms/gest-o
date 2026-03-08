-- ============================================================
-- Migration 002: Tabelas de dados do PDV
-- ============================================================

-- ──────────────────────────────────────────────────────────
-- CATEGORIAS
-- ──────────────────────────────────────────────────────────
create table if not exists public.categorias (
  id         uuid default uuid_generate_v4() primary key,
  user_id    uuid references auth.users(id) on delete cascade not null,
  nome       text not null,
  tipo       text not null check (tipo in ('produto','custo','despesa')),
  created_at timestamptz default now()
);

alter table public.categorias enable row level security;
create policy "Usuário gerencia próprias categorias" on public.categorias
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ──────────────────────────────────────────────────────────
-- PRODUTOS
-- ──────────────────────────────────────────────────────────
create table if not exists public.produtos (
  id           uuid default uuid_generate_v4() primary key,
  user_id      uuid references auth.users(id) on delete cascade not null,
  nome         text not null,
  categoria_id uuid references public.categorias(id) on delete set null,
  preco        numeric(12,2) not null default 0,
  custo        numeric(12,2) not null default 0,
  estoque      integer not null default 0,
  cor          text,
  tamanho      text,
  cod_barras   text,
  created_at   timestamptz default now(),
  updated_at   timestamptz default now()
);

alter table public.produtos enable row level security;
create policy "Usuário gerencia próprios produtos" on public.produtos
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create trigger produtos_updated_at
  before update on public.produtos
  for each row execute procedure public.set_updated_at();

-- ──────────────────────────────────────────────────────────
-- VENDAS
-- ──────────────────────────────────────────────────────────
create table if not exists public.vendas (
  id              uuid default uuid_generate_v4() primary key,
  user_id         uuid references auth.users(id) on delete cascade not null,
  total           numeric(12,2) not null,
  desconto        numeric(12,2) default 0,
  valor_recebido  numeric(12,2) not null,
  custo_cmv       numeric(12,2) default 0,
  custo_entrega   numeric(12,2) default 0,
  forma_pagamento text not null default 'pix',
  created_at      timestamptz default now()
);

alter table public.vendas enable row level security;
create policy "Usuário vê próprias vendas" on public.vendas
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ──────────────────────────────────────────────────────────
-- ITENS DE VENDA
-- ──────────────────────────────────────────────────────────
create table if not exists public.itens_venda (
  id          uuid default uuid_generate_v4() primary key,
  venda_id    uuid references public.vendas(id) on delete cascade not null,
  produto_id  uuid references public.produtos(id) on delete set null,
  nome        text not null,
  quantidade  integer not null default 1,
  preco_unit  numeric(12,2) not null default 0,
  custo_unit  numeric(12,2) default 0,
  brinde      boolean default false
);

alter table public.itens_venda enable row level security;
create policy "Usuário vê itens das próprias vendas" on public.itens_venda
  using (
    exists (
      select 1 from public.vendas v
      where v.id = venda_id and v.user_id = auth.uid()
    )
  );

-- ──────────────────────────────────────────────────────────
-- CONTAS A PAGAR
-- ──────────────────────────────────────────────────────────
create table if not exists public.contas_pagar (
  id           uuid default uuid_generate_v4() primary key,
  user_id      uuid references auth.users(id) on delete cascade not null,
  descricao    text not null,
  categoria_id uuid references public.categorias(id) on delete set null,
  valor        numeric(12,2) not null,
  vencimento   date,
  pago         boolean default false,
  mes          text not null,  -- formato YYYY-MM
  created_at   timestamptz default now()
);

alter table public.contas_pagar enable row level security;
create policy "Usuário gerencia próprias contas" on public.contas_pagar
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ──────────────────────────────────────────────────────────
-- DESPESAS OPERACIONAIS
-- ──────────────────────────────────────────────────────────
create table if not exists public.despesas (
  id               uuid default uuid_generate_v4() primary key,
  user_id          uuid references auth.users(id) on delete cascade not null,
  nome             text not null,
  categoria_id     uuid references public.categorias(id) on delete set null,
  valor            numeric(12,2) not null,
  data_pagamento   date,
  forma_pagamento  text default 'pix',
  recorrente       boolean default false,
  observacao       text,
  mes              text not null,  -- formato YYYY-MM
  created_at       timestamptz default now()
);

alter table public.despesas enable row level security;
create policy "Usuário gerencia próprias despesas" on public.despesas
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ──────────────────────────────────────────────────────────
-- HISTÓRICO DE METAS
-- ──────────────────────────────────────────────────────────
create table if not exists public.metas_historico (
  id            uuid default uuid_generate_v4() primary key,
  user_id       uuid references auth.users(id) on delete cascade not null,
  mes           text not null,  -- formato YYYY-MM
  faturamento   numeric(12,2) default 0,
  margem        numeric(5,2) default 0,
  ticket        numeric(12,2) default 0,
  custos_admin  numeric(12,2) default 0,
  resultado     numeric(12,2) default 0,
  fat_real      numeric(12,2) default 0,
  num_vendas    integer default 0,
  saved_at      timestamptz default now(),
  unique(user_id, mes)
);

alter table public.metas_historico enable row level security;
create policy "Usuário gerencia próprias metas" on public.metas_historico
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ──────────────────────────────────────────────────────────
-- ÍNDICES para performance
-- ──────────────────────────────────────────────────────────
create index if not exists idx_vendas_user_date on public.vendas(user_id, created_at desc);
create index if not exists idx_produtos_user on public.produtos(user_id);
create index if not exists idx_contas_user_mes on public.contas_pagar(user_id, mes);
create index if not exists idx_despesas_user_mes on public.despesas(user_id, mes);
create index if not exists idx_categorias_user_tipo on public.categorias(user_id, tipo);
