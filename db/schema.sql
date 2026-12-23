create extension if not exists pgcrypto;
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text unique, password_hash text, is_guest boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists characters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  name text not null unique, gender text not null, weapon text not null,
  map text not null default 'village', x double precision not null default 800, y double precision not null default 620,
  realm text not null default 'Ngưng Khí', layer int not null default 1,
  cultivation bigint not null default 0, spirit_stones bigint not null default 50 check (spirit_stones >= 0),
  state jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists guilds (
  id uuid primary key default gen_random_uuid(), name text not null unique,
  leader_character_id uuid references characters(id), level int not null default 1, fund bigint not null default 0 check (fund >= 0)
);
create table if not exists market_listings (
  id uuid primary key default gen_random_uuid(), seller_character_id uuid references characters(id),
  item_name text not null, price bigint not null, sold_at timestamptz, created_at timestamptz not null default now()
);
create table if not exists auctions (
  id uuid primary key default gen_random_uuid(), seller_character_id uuid references characters(id),
  item_name text not null, current_bid bigint not null, highest_bidder_id uuid references characters(id),
  closed_at timestamptz, created_at timestamptz not null default now()
);
create table if not exists mails (
  id uuid primary key default gen_random_uuid(), from_name text not null, to_name text not null,
  body text not null, spirit_stones bigint not null default 0, claimed_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists idx_characters_user on characters(user_id);
create index if not exists idx_mails_to on mails(to_name);
create table if not exists trades (
  id uuid primary key default gen_random_uuid(),
  seller_character_id uuid references characters(id), buyer_name text not null,
  item_name text not null, price bigint not null, status text not null default 'pending',
  created_at timestamptz not null default now()
);
create table if not exists parties (
  id uuid primary key default gen_random_uuid(),
  leader_character_id uuid references characters(id),
  created_at timestamptz not null default now()
);
create table if not exists party_members (
  party_id uuid references parties(id) on delete cascade,
  character_id uuid references characters(id),
  primary key (party_id, character_id)
);
-- The server runs this whole file at every start, so later changes are added below as idempotent statements.
alter table market_listings add column if not exists cancelled_at timestamptz;
alter table auctions add column if not exists ends_at timestamptz;
create index if not exists idx_market_open on market_listings(created_at) where sold_at is null and cancelled_at is null;
create index if not exists idx_auctions_open on auctions(ends_at) where closed_at is null;
create index if not exists idx_trades_buyer on trades(buyer_name) where status = 'pending';
create index if not exists idx_party_members_character on party_members(character_id);
