# 🛍️ Wohtech PDV

Sistema completo de Ponto de Venda e Gestão Financeira para varejo, com autenticação via Supabase e deploy na Vercel.

---

## ✨ Funcionalidades

- **PDV (Caixa)** — vendas com carrinho, brindes, frete, múltiplos pagamentos
- **Produtos** — cadastro com CMV, estoque, código de barras
- **Relatórios** — filtro por período, exportação Excel e PDF
- **Financeiro** — Contas a Pagar, Despesas, DRE mensal
- **Simulador de Metas** — projeções com histórico mensal
- **Autenticação** — login/cadastro/recuperação via Supabase Auth
- **Multi-usuário** — cada loja tem seus próprios dados (RLS)

---

## 🚀 Setup local em 5 minutos

### 1. Clone e instale

```bash
git clone https://github.com/SEU_USER/wohtech-pdv.git
cd wohtech-pdv
npm install
```

### 2. Crie o projeto no Supabase

1. Acesse [supabase.com](https://supabase.com) → **New Project**
2. Anote: `Project URL` e `anon key` (Settings → API)
3. Também copie a `service_role key`

### 3. Configure as variáveis de ambiente

```bash
cp .env.example .env.local
```

Edite `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://XXXXX.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGci...
```

### 4. Rode as migrations no Supabase

No painel do Supabase → **SQL Editor** → **New Query**:

1. Cole e execute o conteúdo de `supabase/migrations/001_profiles.sql`
2. Cole e execute o conteúdo de `supabase/migrations/002_pdv_tables.sql`

### 5. Copie o arquivo do PDV para public/

```bash
cp /caminho/para/WohtechPDV_v11.jsx public/WohtechPDV_v11.jsx
```

### 6. Rode localmente

```bash
npm run dev
# Acesse: http://localhost:3000
```

---

## 📦 Deploy na Vercel

### Via GitHub (recomendado)

```bash
# 1. Crie repositório no GitHub e faça push
git init
git add .
git commit -m "feat: initial commit"
git branch -M main
git remote add origin https://github.com/SEU_USER/wohtech-pdv.git
git push -u origin main

# 2. No Vercel:
#    → vercel.com → Import Project → GitHub → wohtech-pdv
#    → Configure as Environment Variables abaixo
#    → Deploy!
```

### Variáveis de Ambiente na Vercel

| Variável | Onde encontrar |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Settings → API → anon public |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Settings → API → service_role |

### Via CLI Vercel

```bash
npm i -g vercel
vercel login
vercel --prod
# O CLI vai pedir as env vars automaticamente
```

---

## 🗄️ Supabase — Configuração de Autenticação

### Habilitar confirmação de e-mail (recomendado em produção)

Supabase → Authentication → Settings:
- **Email confirmations**: ON
- **Site URL**: `https://seu-app.vercel.app`
- **Redirect URLs**: `https://seu-app.vercel.app/**`

### Desabilitar confirmação (desenvolvimento/teste)

Supabase → Authentication → Settings:
- **Email confirmations**: OFF

---

## 📁 Estrutura do Projeto

```
wohtech-pdv/
├── app/
│   ├── layout.js              # Root layout Next.js
│   ├── page.js                # Redirect → /dashboard
│   ├── login/
│   │   └── page.js            # Página de login
│   └── dashboard/
│       └── page.js            # Dashboard (server component)
├── components/
│   └── PDVApp.js              # Wrapper com logout
├── lib/
│   └── supabase/
│       ├── client.js          # Supabase browser client
│       └── server.js          # Supabase server client
├── supabase/
│   └── migrations/
│       ├── 001_profiles.sql   # Tabela de perfis + trigger
│       └── 002_pdv_tables.sql # Todas as tabelas do PDV
├── public/
│   ├── pdv-app.html           # Shell HTML para o app JSX
│   └── WohtechPDV_v11.jsx    # Sistema PDV principal
├── middleware.js              # Proteção de rotas
├── .env.local                 # Vars locais (não commitar!)
├── .env.example               # Template público
└── .gitignore
```

---

## 🔐 Segurança

- **Row Level Security (RLS)** ativado em todas as tabelas — cada usuário acessa apenas seus próprios dados
- **Middleware** protege todas as rotas que não são `/login`
- **Service Role Key** nunca exposta ao cliente (apenas server-side)
- Senhas gerenciadas 100% pelo Supabase Auth (bcrypt)

---

## 🛠️ Tecnologias

| Tecnologia | Uso |
|---|---|
| Next.js 14 (App Router) | Framework |
| Supabase Auth | Autenticação |
| Supabase PostgreSQL | Banco de dados |
| Row Level Security | Multi-tenancy |
| Vercel | Deploy e CDN |
| React 18 (CDN) | PDV app (client-side) |

---

## 📝 Comandos úteis

```bash
npm run dev      # Servidor de desenvolvimento
npm run build    # Build de produção
npm run start    # Servidor de produção local
npm run lint     # Linter
```

---

## 🤝 Contribuindo

1. Fork o projeto
2. Crie sua branch: `git checkout -b feat/nova-funcionalidade`
3. Commit: `git commit -m 'feat: adiciona X'`
4. Push: `git push origin feat/nova-funcionalidade`
5. Abra um Pull Request

---

Feito com ❤️ para a Wohtech
