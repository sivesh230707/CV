-- Get hired initial schema
-- Auth0 is the identity provider, so user_id is the Auth0 `sub` claim (text).
-- The app talks to the database through the service-role key on the server;
-- RLS below protects against any direct client access with the anon key.

create table if not exists public.resumes (
  id text primary key,
  user_id text not null,
  title text not null,
  portfolio_id text not null unique,
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists resumes_user_id_idx on public.resumes (user_id);
create index if not exists resumes_portfolio_id_idx on public.resumes (portfolio_id);

create table if not exists public.portfolio_events (
  id bigint generated always as identity primary key,
  portfolio_id text not null,
  kind text not null check (kind in ('view', 'qr_scan')),
  created_at timestamptz not null default now()
);

create index if not exists portfolio_events_portfolio_id_idx
  on public.portfolio_events (portfolio_id);

-- Row Level Security: deny-by-default for anon/authenticated roles.
-- The server uses the service role, which bypasses RLS; no permissive
-- policies are defined, so the anon key can read/write nothing.
alter table public.resumes enable row level security;
alter table public.portfolio_events enable row level security;
