-- Migration 001: Email verification (@rmutp.ac.th) + 6-digit OTP + Password Hashing
-- Standard PostgreSQL (portable off Supabase)

-- 1. Account columns
alter table "Account" add column if not exists email text;
alter table "Account" add column if not exists email_verified_at timestamptz;
alter table "Account" add column if not exists password_hash text;

create unique index if not exists account_email_key
  on "Account"(lower(email))
  where email is not null;

-- 2. OTP table
create table if not exists email_otps (
  id         bigserial primary key,
  email      text not null,
  purpose    text not null check (purpose in ('register', 'verify_email', 'reset_password')),
  idacc      text,
  code_hash  text not null,
  expires_at timestamptz not null,
  attempts   int not null default 0,
  ip         text,
  created_at timestamptz not null default now()
);

create index if not exists email_otps_lookup
  on email_otps(lower(email), purpose, created_at desc);

-- 3. Shared rate-limit events (OTP & login)
create table if not exists auth_rate_events (
  id         bigserial primary key,
  bucket     text not null,
  created_at timestamptz not null default now()
);

create index if not exists auth_rate_events_bucket
  on auth_rate_events(bucket, created_at desc);

-- 4. Lock down OTP & rate-limit tables from anon/client access
alter table email_otps enable row level security;
alter table auth_rate_events enable row level security;
