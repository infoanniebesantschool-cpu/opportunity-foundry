-- Admin CMS Setup Migration (idempotent)
-- Creates `site_content` (key-value section CMS), `posts` (if not already created),
-- ensures `user_roles` & `is_editor` helpers exist, configures the `site-assets`
-- public storage bucket, and enables strict Row Level Security (RLS).

-- 0. Ensure role helpers & updated_at trigger exist (safe on existing projects)
do $$
begin
  create type public.app_role as enum ('admin', 'editor');
exception
  when duplicate_object then null;
end
$$;

create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id and role = _role
  )
$$;

create or replace function public.is_editor(_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id and role in ('admin', 'editor')
  )
$$;

revoke all on function public.has_role(uuid, public.app_role) from public, anon;
revoke all on function public.is_editor(uuid) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;
grant execute on function public.is_editor(uuid) to authenticated, service_role;

drop policy if exists "Users can read their own roles" on public.user_roles;
create policy "Users can read their own roles"
  on public.user_roles
  for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "Admins manage roles" on public.user_roles;
create policy "Admins manage roles"
  on public.user_roles
  for all
  to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. `site_content` table (Key-Value / Section CMS)
create table if not exists public.site_content (
  id uuid primary key default gen_random_uuid(),
  section_key text not null unique,
  content jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);

grant select on public.site_content to anon;
grant select, insert, update, delete on public.site_content to authenticated;
grant all on public.site_content to service_role;

alter table public.site_content enable row level security;

drop policy if exists "Public can read site_content" on public.site_content;
create policy "Public can read site_content"
  on public.site_content
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins insert site_content" on public.site_content;
create policy "Admins insert site_content"
  on public.site_content
  for insert
  to authenticated
  with check (public.is_editor(auth.uid()));

drop policy if exists "Admins update site_content" on public.site_content;
create policy "Admins update site_content"
  on public.site_content
  for update
  to authenticated
  using (public.is_editor(auth.uid()))
  with check (public.is_editor(auth.uid()));

drop policy if exists "Admins delete site_content" on public.site_content;
create policy "Admins delete site_content"
  on public.site_content
  for delete
  to authenticated
  using (public.is_editor(auth.uid()));

drop trigger if exists site_content_updated_at on public.site_content;
create trigger site_content_updated_at
  before update on public.site_content
  for each row
  execute function public.set_updated_at();

-- Seed initial default values matching the current hardcoded website content
insert into public.site_content (section_key, content)
values
  (
    'hero',
    '{
      "eyebrow": "Narmadapuram, Madhya Pradesh · Since 2002",
      "title": "Creating opportunities to learn, work and live with dignity.",
      "lead": "Dr. Annie Besant Special School supports children and young people with intellectual disabilities through special education, residential care, rehabilitation and real vocational skills — the kind that lead to work, income and a place in community life.",
      "imageUrl": "",
      "imageAlt": "Hands weaving strips of recycled sari fabric into a colourful rug on a wooden handloom",
      "imageCaption": "Our handloom project turns discarded cloth into bedsheets, mats and covers that people buy — training that becomes earning.",
      "whoWeAreEyebrow": "Who we are",
      "whoWeAreTitle": "A registered institution, not a campaign.",
      "whoWeAreLead": "A registered, non-profit voluntary organisation in Narmadapuram, Madhya Pradesh, working for the education, rehabilitation and skill development of children and young people with intellectual disabilities.",
      "whoWeAreParagraphs": [
        "The organisation''s roots go back to 1985. In 2002 it began a new journey for children with intellectual disabilities, and in 2003 was registered with the Department of Social Justice, Government of Madhya Pradesh.",
        "Since 2001 the team has carried out door-to-door surveys in interior villages every year, because many families were never told that education was an option. The special school and the residential facility are partially funded by the state government; the rest is met by donors."
      ],
      "whoWeSupportImageUrl": "",
      "whoWeSupportImageAlt": "A special-education classroom with low tables, picture cards, wooden blocks and an abacus",
      "whoWeSupportEyebrow": "Who we support",
      "whoWeSupportTitle": "Supporting every individual''s potential.",
      "whoWeSupportLead": "Children and young people with intellectual and developmental disabilities, primarily from lower-income families and weaker sections of society in and around Narmadapuram.",
      "whoWeSupportBullets": [
        "A sanctioned intake of 75 learners — 50 day scholars and 25 residential places.",
        "Most day scholars travel from nearby villages in a modified van run by the school.",
        "Families are involved throughout: health evaluation, awareness camps and Niramaya insurance support.",
        "Learners with and without disabilities study together at the Sangeet Academy."
      ],
      "whoWeSupportQuote": "Every individual is different. Our approach begins with understanding each person''s abilities, needs and potential.",
      "closingCtaTitle": "There is ability here. Support helps create the conditions in which it grows.",
      "closingCtaDescription": "Your contribution goes towards teaching, care, vocational materials and the transport that gets learners through the gate each morning."
    }'::jsonb
  ),
  (
    'about',
    '{
      "eyebrow": "About us",
      "title": "Four decades of education, two decades of inclusion.",
      "lead": "A registered, non-profit voluntary organisation in Narmadapuram, Madhya Pradesh, working for the education, rehabilitation and skill development of children and young people with intellectual disabilities.",
      "storyEyebrow": "Our story",
      "storyTitle": "It began with a school, and a challenge nobody expected.",
      "storyParagraphs": [
        "The institution''s journey began with Pritish Chandra Dutta — known locally as a father to the poor and a freedom fighter — and his wife, the social worker Smt. Arti Dutta. Together they founded Dr. Annie Besant Hr. Sec. School in 1985, named for Annie Besant, who though foreign-born devoted herself to Indian society.",
        "The school was started to educate children from middle-class families. Seeing the children''s interest in music and dance, the Dr. Annie Besant Sangeet Academy followed in 2000, affiliated to Prayag Sangeet Samiti, Allahabad. Cultural programmes since then have given students a stage and a live audience.",
        "Then some children with significant intellectual disabilities came to the school to study. The institution treated it as a challenge rather than a problem, and in 2002 began a new journey for the welfare of children with intellectual disabilities. Finding those children in the surrounding society turned out to be the hardest part.",
        "From 2001, door-to-door surveys began in interior villages — and they have continued every year since. In 2003 the organisation received affiliation from the Department of Social Justice and was registered as a special school. The first learners were Ruchita Bareley, Roshni Sharma, Priyanka Parey and Sheelu Sarathe; their parents, as the organisation puts it, jolted a society that had been taught to hide disability.",
        "The purpose has not changed since: to help learners become self-dependent, to bring them into the mainstream of social life, and to provide rehabilitation — work the organisation describes as going on round the clock."
      ],
      "campusImageUrl": "",
      "campusImageAlt": "The organisation''s campus building with a ramped, accessible entrance and courtyard",
      "mission": "The all-round development and rehabilitation of children and young people with intellectual and developmental disabilities — through education, skill training and awareness — so that they can join the mainstream of society.",
      "vision": "A community in which every individual with an intellectual disability is identified early, taught well, skilled for work, and included as a contributor.",
      "philosophy": "Begin with what a person can do. Build from there — patiently, with the family alongside."
    }'::jsonb
  ),
  (
    'stats',
    '{
      "items": [
        { "value": "2002", "label": "Special school established" },
        { "value": "75", "label": "Sanctioned learner intake (50 day + 25 residential)" },
        { "value": "25", "label": "Residential places at Samarth Vihar" },
        { "value": "2001", "label": "Village surveys running every year since" }
      ]
    }'::jsonb
  ),
  (
    'donate_details',
    '{
      "heroEyebrow": "Give with purpose",
      "heroTitle": "Help create opportunities, skills and independence.",
      "heroLead": "Your contribution supports special education, residential care, rehabilitation and the vocational workshop where training turns into earning.",
      "upiId": "amss@indianbk",
      "upiQrUrl": null,
      "accountName": "Dr ANNI BESANT SPECIAL SAMITI",
      "bankName": "Canara Bank",
      "accountNumber": "2367101003760",
      "ifsc": "CNRB0002367",
      "branch": "Canara Bank, Opp. Bus Stand, Hoshangabad, Madhya Pradesh, India",
      "societyPan": null,
      "corporateEmail": "directoranniebesantschool@gmail.com",
      "popupEnabled": true,
      "popupTitle": "Help children learn, work & live with dignity",
      "popupDescription": "Every contribution funds special education, residential care and vocational training at Dr. Annie Besant Special School."
    }'::jsonb
  ),
  (
    'contact_info',
    '{
      "heroEyebrow": "Contact",
      "heroTitle": "Talk to the people who run the school.",
      "heroLead": "Families, donors, partners and volunteers all reach the same office. Call, message on WhatsApp, write, or simply come and see the campus.",
      "orgName": "Dr. Annie Besant Special School (Center for Intellectual & Developmental Disabilities)",
      "shortName": "Dr. Annie Besant Special School",
      "legalName": "Dr. Annie Besant Special Samiti",
      "summary": "A registered, non-profit voluntary organisation in Narmadapuram, Madhya Pradesh, working for the education, rehabilitation and skill development of children and young people with intellectual disabilities.",
      "headerTagline": "NGO helping children with intellectual disability",
      "societyRegistration": "15118, Hoshangabad, MP",
      "phones": ["+91 97550 62570"],
      "niramayaPhone": "+91 88172 36834",
      "whatsapp": "919755062570",
      "emails": ["directoranniebesantschool@gmail.com", "admin@anniebesantschool.in", "anbclerk3@gmail.com"],
      "headerEmails": ["admin@anniebesantschool.in", "directoranniebesantschool@gmail.com"],
      "addressLine1": "“Samarth Parishar”, Reva Bhagvati Nagar, Phase – I",
      "addressLine2": "Malakhedi Road, Narmadapuram",
      "region": "Madhya Pradesh",
      "postalCode": "461001",
      "country": "India",
      "hours": null,
      "mapQuery": "Dr Annie Besant Special School, Malakhedi Road, Narmadapuram, Madhya Pradesh 461001",
      "facebook": "http://www.facebook.com/anniebesantspecialschool",
      "twitter": "http://www.twitter.com/abs_hbd",
      "instagram": "",
      "youtube": ""
    }'::jsonb
  )
on conflict (section_key) do nothing;

-- 2. `posts` table (created if not already present; note `cms_blog_posts` and `cms_news` remain the active journal tables)
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  type text not null default 'blog' check (type in ('blog', 'news')),
  excerpt text not null default '',
  content text not null default '',
  cover_image_url text,
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_posts_status_published_at
  on public.posts (status, published_at desc);

grant select on public.posts to anon;
grant select, insert, update, delete on public.posts to authenticated;
grant all on public.posts to service_role;

alter table public.posts enable row level security;

drop policy if exists "Public can read published posts" on public.posts;
create policy "Public can read published posts"
  on public.posts
  for select
  to anon, authenticated
  using (status = 'published');

drop policy if exists "Admins read all posts" on public.posts;
create policy "Admins read all posts"
  on public.posts
  for select
  to authenticated
  using (public.is_editor(auth.uid()));

drop policy if exists "Admins insert posts" on public.posts;
create policy "Admins insert posts"
  on public.posts
  for insert
  to authenticated
  with check (public.is_editor(auth.uid()));

drop policy if exists "Admins update posts" on public.posts;
create policy "Admins update posts"
  on public.posts
  for update
  to authenticated
  using (public.is_editor(auth.uid()))
  with check (public.is_editor(auth.uid()));

drop policy if exists "Admins delete posts" on public.posts;
create policy "Admins delete posts"
  on public.posts
  for delete
  to authenticated
  using (public.is_editor(auth.uid()));

drop trigger if exists posts_updated_at on public.posts;
create trigger posts_updated_at
  before update on public.posts
  for each row
  execute function public.set_updated_at();

-- 3. Public Storage Bucket `site-assets` (hero images, gallery, QR codes, blog covers)
insert into storage.buckets (id, name, public)
values ('site-assets', 'site-assets', true)
on conflict (id) do update set public = true;

drop policy if exists "Public can view site assets" on storage.objects;
create policy "Public can view site assets"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'site-assets');

drop policy if exists "Admins upload site assets" on storage.objects;
create policy "Admins upload site assets"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'site-assets' and public.is_editor(auth.uid()));

drop policy if exists "Admins update site assets" on storage.objects;
create policy "Admins update site assets"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'site-assets' and public.is_editor(auth.uid()));

drop policy if exists "Admins delete site assets" on storage.objects;
create policy "Admins delete site assets"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'site-assets' and public.is_editor(auth.uid()));
