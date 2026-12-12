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
  {
    // History: one line for everything that happens (orders, codes, wallet, agents, cards,
    // logins). Past orders and wallet movements are copied in so the history starts complete.
    id: "005_history",
    sql: `
create table cs_events (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor text not null check (actor in ('owner','agent')),
  agent_id uuid references cs_agents(id),
  order_id uuid references cs_orders(id),
  kind text not null,
  message text not null,
  amount bigint,
  balance_after bigint,
  detail text not null default ''
);
create index cs_events_at on cs_events(at desc, id desc);
create index cs_events_agent on cs_events(agent_id, at desc, id desc);
alter table cs_events enable row level security;

insert into cs_events(at, actor, agent_id, order_id, kind, message, amount, balance_after, detail)
select * from (
  select t.created_at as at,
         case when t.kind = 'purchase' then 'agent' else 'owner' end as actor,
         t.agent_id, t.order_id,
         case t.kind when 'purchase' then 'order' when 'refund' then 'cancel' else t.kind end as kind,
         case t.kind
           when 'purchase' then 'طلب #' || o.no || ': ' || o.product_name || ' × ' || o.quantity
           when 'refund' then 'إلغاء الطلب #' || o.no || ' وإرجاع المبلغ'
           when 'topup' then 'شحن المحفظة'
           else 'خصم من المحفظة' end as message,
         t.amount, t.balance_after,
         case when t.kind = 'purchase' then coalesce(o.agent_note, '') else t.note end as detail
    from cs_wallet_tx t left join cs_orders o on o.id = t.order_id
  union all
  select coalesce(o.handled_at, o.created_at), 'owner', o.agent_id, o.id, 'codes',
         'إرسال الأكواد للطلب #' || o.no || ': ' || o.product_name, null, null, o.codes
    from cs_orders o where o.status = 'delivered'
) past order by at;
`,
  },
  {
    // Cards of an order the owner could not supply: their price went back to the agent's wallet.
    id: "006_refunded_cards",
    sql: `alter table cs_orders add column refunded int not null default 0 check (refunded >= 0 and refunded <= quantity);`,
  },
  {
    // The agent's login code, encrypted (lib/secretBox.js), so the owner can see it again.
    id: "007_agent_code_box",
    sql: `alter table cs_agents add column password_box text;`,
  },
  {
    // «غير متوفر»: the card stays visible to agents but cannot be bought until it is back.
    id: "008_in_stock",
    sql: `alter table cs_products add column in_stock boolean not null default true;`,
  },
  {
    // Deleted cards are kept here (a copy of the rows) so the owner can undo a delete for 10 minutes.
    id: "009_card_trash",
    sql: `
create table cs_trash (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  label text not null,
  items jsonb not null,
  restored_at timestamptz
);
alter table cs_trash enable row level security;
`,
  },
  {
    // A card can have no price yet (the owner sets it); such a card cannot be bought.
    id: "010_price_optional",
    sql: `alter table cs_products alter column price drop not null;
create table cs_price_backup (product_id uuid primary key, name text not null, price bigint, saved_at timestamptz not null default now());
alter table cs_price_backup enable row level security;`,
  },
  {
    // Ads (videos or pictures) shown in the big banner at the top of the website. The files live in
    // Workers KV on Cloudflare; cs_ad_media keeps them only where there is no KV (local tests).
    id: "011_ads",
    sql: `create table cs_ads (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('video', 'image')),
  media_key text not null,
  mime text not null,
  size_bytes bigint not null default 0,
  title text not null default '',
  subtitle text not null default '',
  button_text text not null default '',
  active boolean not null default true,
  sort int not null default 0,
  created_at timestamptz not null default now()
);
alter table cs_ads enable row level security;
create table cs_ad_media (key text primary key, mime text not null, bytes bytea not null, created_at timestamptz not null default now());
alter table cs_ad_media enable row level security;`,
  },
  {
    // Ads like a games store: a short name for the button under the banner, a small badge
    // («متاح الآن»), small words (PS5 · Xbox) and the card it sells (its price shows, «اطلب» opens it).
    id: "012_ad_details",
    sql: `alter table cs_ads add column tab_label text not null default '';
alter table cs_ads add column tag text not null default '';
alter table cs_ads add column chips text not null default '';
alter table cs_ads add column family_key text not null default '';`,
  },
];
