-- Adds credential auth (password hashes) and server-side sessions.
alter table users add column if not exists password_hash text;

-- Backfill any pre-existing rows before enforcing NOT NULL (safe no-op on a fresh table).
update users set password_hash = '' where password_hash is null;

alter table users alter column password_hash set not null;

create table if not exists sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  token_hash text not null unique,
  user_agent text,
  ip_address text,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
