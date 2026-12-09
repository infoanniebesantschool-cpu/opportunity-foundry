-- Blog & News Snippets Publishing System migration
-- Safe to run on an existing project: uses IF NOT EXISTS / DROP POLICY IF EXISTS.
-- Keeps `cms_blog_posts` (articles) and `cms_news` (news snippets) intact and adds
-- a public `post-images` storage bucket with editor-only write policies.

-- 1. Ensure helper function exists (already created in base CMS migration)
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

-- 2. Blog articles table (`cms_blog_posts`)
create table if not exists public.cms_blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  published_at date not null default current_date,
  category text not null default 'Journal',
  excerpt text not null default '',
  body text[] not null default '{}',
  image_url text,
  image_alt text not null default '',
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_cms_blog_posts_published_date
  on public.cms_blog_posts (published, published_at desc);

grant select on public.cms_blog_posts to anon;
grant select, insert, update, delete on public.cms_blog_posts to authenticated;
grant all on public.cms_blog_posts to service_role;

alter table public.cms_blog_posts enable row level security;

drop policy if exists "Public can read published cms_blog_posts" on public.cms_blog_posts;
create policy "Public can read published cms_blog_posts"
  on public.cms_blog_posts
  for select
  to anon, authenticated
  using (published = true);

drop policy if exists "Editors read all cms_blog_posts" on public.cms_blog_posts;
create policy "Editors read all cms_blog_posts"
  on public.cms_blog_posts
  for select
  to authenticated
  using (public.is_editor(auth.uid()));

drop policy if exists "Editors insert cms_blog_posts" on public.cms_blog_posts;
create policy "Editors insert cms_blog_posts"
  on public.cms_blog_posts
  for insert
  to authenticated
  with check (public.is_editor(auth.uid()));

drop policy if exists "Editors update cms_blog_posts" on public.cms_blog_posts;
create policy "Editors update cms_blog_posts"
  on public.cms_blog_posts
  for update
  to authenticated
  using (public.is_editor(auth.uid()))
  with check (public.is_editor(auth.uid()));

drop policy if exists "Editors delete cms_blog_posts" on public.cms_blog_posts;
create policy "Editors delete cms_blog_posts"
  on public.cms_blog_posts
  for delete
  to authenticated
  using (public.is_editor(auth.uid()));

drop trigger if exists cms_blog_posts_updated_at on public.cms_blog_posts;
create trigger cms_blog_posts_updated_at
  before update on public.cms_blog_posts
  for each row
  execute function public.set_updated_at();

-- 3. News snippets table (`cms_news`)
create table if not exists public.cms_news (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  published_at date not null default current_date,
  category text not null default 'News',
  summary text not null default '',
  body text[] not null default '{}',
  image_url text,
  image_alt text not null default '',
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_cms_news_published_date
  on public.cms_news (published, published_at desc);

grant select on public.cms_news to anon;
grant select, insert, update, delete on public.cms_news to authenticated;
grant all on public.cms_news to service_role;

alter table public.cms_news enable row level security;

drop policy if exists "Public can read published cms_news" on public.cms_news;
create policy "Public can read published cms_news"
  on public.cms_news
  for select
  to anon, authenticated
  using (published = true);

drop policy if exists "Editors read all cms_news" on public.cms_news;
create policy "Editors read all cms_news"
  on public.cms_news
  for select
  to authenticated
  using (public.is_editor(auth.uid()));

drop policy if exists "Editors insert cms_news" on public.cms_news;
create policy "Editors insert cms_news"
  on public.cms_news
  for insert
  to authenticated
  with check (public.is_editor(auth.uid()));

drop policy if exists "Editors update cms_news" on public.cms_news;
create policy "Editors update cms_news"
  on public.cms_news
  for update
  to authenticated
  using (public.is_editor(auth.uid()))
  with check (public.is_editor(auth.uid()));

drop policy if exists "Editors delete cms_news" on public.cms_news;
create policy "Editors delete cms_news"
  on public.cms_news
  for delete
  to authenticated
  using (public.is_editor(auth.uid()));

drop trigger if exists cms_news_updated_at on public.cms_news;
create trigger cms_news_updated_at
  before update on public.cms_news
  for each row
  execute function public.set_updated_at();

-- 4. Public storage bucket `post-images` for blog & news cover/inline images
insert into storage.buckets (id, name, public)
values ('post-images', 'post-images', true)
on conflict (id) do update set public = true;

drop policy if exists "Public can view post images" on storage.objects;
create policy "Public can view post images"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'post-images');

drop policy if exists "Editors upload post images" on storage.objects;
create policy "Editors upload post images"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'post-images' and public.is_editor(auth.uid()));

drop policy if exists "Editors update post images" on storage.objects;
create policy "Editors update post images"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'post-images' and public.is_editor(auth.uid()));

drop policy if exists "Editors delete post images" on storage.objects;
create policy "Editors delete post images"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'post-images' and public.is_editor(auth.uid()));
