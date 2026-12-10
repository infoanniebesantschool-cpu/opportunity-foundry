-- Zero-Fee Dynamic UPI Donations & 80G Verification Table
-- Run this SQL in your Supabase SQL Editor (or via Supabase migrations).

create table if not exists public.donations (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  amount numeric not null check (amount > 0),
  donor_name text not null check (length(trim(donor_name)) > 0),
  donor_email text not null check (length(trim(donor_email)) > 0),
  donor_phone text not null check (length(trim(donor_phone)) >= 7),
  wants_80g boolean not null default false,
  donor_pan text,
  donor_address text,
  utr_number text not null unique,
  status text not null default 'pending_verification'
    check (status in ('pending_verification', 'verified', 'rejected')),
  admin_notes text,
  created_at timestamptz not null default now(),
  verified_at timestamptz,

  constraint donations_utr_12_digits_check
    check (length(trim(utr_number)) = 12 and trim(utr_number) ~ '^[0-9]{12}$'),
  constraint donations_pan_format_check
    check (donor_pan is null or donor_pan ~ '^[A-Z]{5}[0-9]{4}[A-Z]{1}$'),
  constraint donations_80g_compliance_check
    check (
      not wants_80g
      or (
        donor_pan is not null
        and donor_pan ~ '^[A-Z]{5}[0-9]{4}[A-Z]{1}$'
        and donor_address is not null
        and length(trim(donor_address)) > 0
      )
    )
);

create index if not exists idx_donations_status_created_at
  on public.donations (status, created_at desc);

-- Table privileges: public/anon can only INSERT; authenticated admins manage records via RLS
revoke all on public.donations from public, anon;
grant insert on public.donations to anon, authenticated;
grant select, update, delete on public.donations to authenticated;
grant all on public.donations to service_role;

alter table public.donations enable row level security;

-- 1. Allow anonymous/public donors to submit a new donation + 12-digit UTR
drop policy if exists "Public can insert donations" on public.donations;
create policy "Public can insert donations"
  on public.donations
  for insert
  to anon, authenticated
  with check (
    length(trim(utr_number)) = 12
    and trim(utr_number) ~ '^[0-9]{12}$'
    and amount > 0
    and status = 'pending_verification'
    and verified_at is null
  );

-- 2. Restrict SELECT, UPDATE, DELETE strictly to authenticated admin/editor users
drop policy if exists "Admins can read donations" on public.donations;
create policy "Admins can read donations"
  on public.donations
  for select
  to authenticated
  using (public.is_editor(auth.uid()));

drop policy if exists "Admins can update donations" on public.donations;
create policy "Admins can update donations"
  on public.donations
  for update
  to authenticated
  using (public.is_editor(auth.uid()))
  with check (public.is_editor(auth.uid()));

drop policy if exists "Admins can delete donations" on public.donations;
create policy "Admins can delete donations"
  on public.donations
  for delete
  to authenticated
  using (public.is_editor(auth.uid()));
