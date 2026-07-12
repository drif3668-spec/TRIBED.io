-- Core platform schema: users, strategies, plans, testimonials, trading accounts,
-- strategy links, subscriptions, trades, and the admin activity log.
create extension if not exists pgcrypto;

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  role text not null default 'client' check (role in ('client', 'admin')),
  trial_started_at timestamptz not null default now(),
  trial_ends_at timestamptz not null default now() + interval '14 days',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists strategies (
  id uuid primary key default gen_random_uuid(),
  avatar_url text,
  name text not null,
  description text not null,
  platform text not null check (platform in ('MT4', 'MT5', 'BOTH')),
  success_rate numeric(5, 2) not null default 0,
  monthly_return numeric(8, 2) not null default 0,
  risk_level text not null check (risk_level in ('low', 'medium', 'high')),
  copiers integer not null default 0,
  average_trade_duration text not null default '30 دقيقة',
  symbols text[] not null default '{}',
  min_balance numeric(12, 2) not null default 0,
  status text not null default 'review' check (status in ('active', 'paused', 'review')),
  is_featured boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists plans (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  price_usd numeric(10, 2) not null default 0,
  trial_days integer not null default 0,
  features text[] not null default '{}',
  is_popular boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists testimonials (
  id uuid primary key default gen_random_uuid(),
  avatar_url text,
  name text not null,
  country text not null,
  stars integer not null default 5 check (stars between 1 and 5),
  comment text not null,
  review_date date not null default current_date,
  visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists trading_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  platform text not null check (platform in ('MT4', 'MT5')),
  broker_name text not null,
  leverage text not null,
  account_id_masked text not null,
  investor_password_encrypted text not null,
  balance numeric(14, 2) not null default 0,
  account_type text not null check (account_type in ('Demo', 'Live')),
  status text not null default 'pending' check (status in ('pending', 'active', 'rejected', 'stopped')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists strategy_links (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  strategy_id uuid not null references strategies(id) on delete cascade,
  trading_account_id uuid not null references trading_accounts(id) on delete cascade,
  risk_percent numeric(5, 2) not null default 2,
  status text not null default 'pending' check (status in ('pending', 'active', 'paused', 'stopped')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  plan_id uuid references plans(id) on delete set null,
  status text not null default 'trial' check (status in ('trial', 'active', 'expired', 'needs_upgrade')),
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists trades (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  trading_account_id uuid references trading_accounts(id) on delete set null,
  strategy_id uuid references strategies(id) on delete set null,
  symbol text not null,
  side text not null check (side in ('Buy', 'Sell')),
  entry_price numeric(14, 5) not null,
  stop_loss numeric(14, 5),
  take_profit numeric(14, 5),
  lot_size numeric(10, 2) not null,
  risk_percent numeric(5, 2) not null,
  opened_at timestamptz not null default now(),
  closed_at timestamptz,
  status text not null default 'open' check (status in ('open', 'closed', 'won', 'lost')),
  result_amount numeric(14, 2),
  created_at timestamptz not null default now()
);

create table if not exists admin_activity_log (
  id uuid primary key default gen_random_uuid(),
  actor_email text not null,
  action text not null,
  entity_type text not null,
  entity_id text,
  created_at timestamptz not null default now()
);
