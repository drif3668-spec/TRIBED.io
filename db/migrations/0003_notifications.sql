-- User-facing notifications (dashboard bell, welcome messages, trade/account updates).
create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  type text not null default 'general' check (type in ('general', 'trade', 'account', 'subscription', 'strategy')),
  title text not null,
  body text not null default '',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
