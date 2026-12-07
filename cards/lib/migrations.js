/**
 * Schema. Amounts are integers in cents (300 $ = 30000). Never edit an applied migration:
 * add a new one at the end of the list instead.
 */
export const MIGRATIONS = [
  {
    id: "001_init",
    sql: `
create table cs_owner (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table cs_agents (
  id uuid primary key default gen_random_uuid(),
  username text not null,
  username_key text not null unique,
  phone text,
  password_hash text not null,
  balance bigint not null default 0 check (balance >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table cs_products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default '',
  description text not null default '',
  price bigint not null check (price > 0),
  image bytea,
  image_type text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table cs_orders (
  id uuid primary key default gen_random_uuid(),
  no bigint generated always as identity unique,
  agent_id uuid not null references cs_agents(id),
  product_id uuid references cs_products(id) on delete set null,
  product_name text not null,
  unit_price bigint not null,
  quantity int not null check (quantity between 1 and 100),
  total bigint not null check (total > 0),
  status text not null default 'pending' check (status in ('pending','delivered','cancelled')),
  agent_note text not null default '',
  codes text not null default '',
  owner_note text not null default '',
  idempotency_key text not null unique,
  created_at timestamptz not null default now(),
  handled_at timestamptz
);
create index cs_orders_agent on cs_orders(agent_id, created_at desc);
create index cs_orders_status on cs_orders(status, created_at);

create table cs_wallet_tx (
  id uuid primary key default gen_random_uuid(),
  agent_id uuid not null references cs_agents(id),
  amount bigint not null,
  balance_after bigint not null,
  kind text not null check (kind in ('topup','deduct','purchase','refund')),
  order_id uuid references cs_orders(id),
  note text not null default '',
  created_at timestamptz not null default now()
);
create index cs_wallet_tx_agent on cs_wallet_tx(agent_id, created_at desc);

create table cs_sessions (
  id_hash text primary key,
  role text not null check (role in ('owner','agent')),
  subject_id uuid not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index cs_sessions_subject on cs_sessions(role, subject_id);

create table cs_login_failures (
  key text not null,
  at timestamptz not null default now()
);
create index cs_login_failures_key on cs_login_failures(key, at);
`,
  },
  {
    id: "002_card_art",
    sql: `
alter table cs_products add column art_brand text;
alter table cs_products add column art_label text;
alter table cs_products add column art_unit text;
alter table cs_products add column sort int not null default 0;
create table cs_flags (key text primary key, at timestamptz not null default now());
`,
  },
  {
    // Supabase publishes tables of the public schema through its Data API (anon / authenticated
    // roles). Row level security with no policies closes that door: only this app's server
    // connection (the table owner) can read or write. Harmless on other Postgres hosts.
    id: "003_row_level_security",
    sql: `
alter table cs_owner enable row level security;
alter table cs_agents enable row level security;
alter table cs_products enable row level security;
alter table cs_orders enable row level security;
alter table cs_wallet_tx enable row level security;
alter table cs_sessions enable row level security;
alter table cs_login_failures enable row level security;
alter table cs_flags enable row level security;
alter table cs_migrations enable row level security;
`,
  },
  {
    // Real card pictures shipped with the site (public/cards/…), used until the owner uploads one.
    id: "004_card_pictures",
    sql: `alter table cs_products add column art_image text;`,
  },
];
