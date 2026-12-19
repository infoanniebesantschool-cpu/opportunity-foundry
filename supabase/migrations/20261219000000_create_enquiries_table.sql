-- Persistent Enquiry Inbox for Contact, CSR, Volunteer, and Give-in-Kind forms
-- Apply via Supabase migrations or the Supabase SQL Editor.

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  enquiry_type text not null
    check (enquiry_type in ('contact', 'csr', 'volunteer', 'in_kind')),
  name text not null check (length(trim(name)) > 0 and length(name) <= 120),
  email text check (email is null or length(email) <= 255),
  phone text check (phone is null or length(phone) <= 30),
  organisation text check (organisation is null or length(organisation) <= 150),
  topic text check (topic is null or length(topic) <= 200),
  message text not null check (length(trim(message)) > 0 and length(message) <= 2000),
  details jsonb not null default '{}'::jsonb,
  status text not null default 'new'
    check (status in ('new', 'in_progress', 'resolved', 'archived')),
  admin_notes text,
  website text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_enquiries_status_created_at
  on public.enquiries (status, created_at desc);

create index if not exists idx_enquiries_type_created_at
  on public.enquiries (enquiry_type, created_at desc);

create or replace function public.set_enquiries_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_enquiries_updated_at on public.enquiries;
create trigger trg_enquiries_updated_at
  before update on public.enquiries
  for each row
  execute function public.set_enquiries_updated_at();

-- Table privileges: public/anon can only INSERT; authenticated editors manage records via RLS
revoke all on public.enquiries from public, anon;
grant insert on public.enquiries to anon, authenticated;
grant select, update, delete on public.enquiries to authenticated;
grant all on public.enquiries to service_role;

alter table public.enquiries enable row level security;

drop policy if exists "Public can submit enquiries" on public.enquiries;
create policy "Public can submit enquiries"
  on public.enquiries
  for insert
  to anon, authenticated
  with check (
    enquiry_type in ('contact', 'csr', 'volunteer', 'in_kind')
    and length(trim(name)) > 0
    and length(trim(message)) > 0
    and coalesce(website, '') = ''
    and status = 'new'
    and admin_notes is null
  );

drop policy if exists "Admins can read enquiries" on public.enquiries;
create policy "Admins can read enquiries"
  on public.enquiries
  for select
  to authenticated
  using (public.is_editor(auth.uid()));

drop policy if exists "Admins can update enquiries" on public.enquiries;
create policy "Admins can update enquiries"
  on public.enquiries
  for update
  to authenticated
  using (public.is_editor(auth.uid()))
  with check (public.is_editor(auth.uid()));

drop policy if exists "Admins can delete enquiries" on public.enquiries;
create policy "Admins can delete enquiries"
  on public.enquiries
  for delete
  to authenticated
  using (public.is_editor(auth.uid()));
