CREATE TABLE public.cms_blog_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  published_at date NOT NULL DEFAULT current_date,
  category text NOT NULL DEFAULT 'Journal',
  excerpt text NOT NULL DEFAULT '',
  body text[] NOT NULL DEFAULT '{}',
  image_url text,
  image_alt text NOT NULL DEFAULT '',
  published boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.cms_blog_posts TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.cms_blog_posts TO authenticated;
GRANT ALL ON public.cms_blog_posts TO service_role;
ALTER TABLE public.cms_blog_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can read published cms_blog_posts" ON public.cms_blog_posts
  FOR SELECT TO anon, authenticated USING (published = true);
CREATE POLICY "Editors read all cms_blog_posts" ON public.cms_blog_posts
  FOR SELECT TO authenticated USING (public.is_editor(auth.uid()));
CREATE POLICY "Editors insert cms_blog_posts" ON public.cms_blog_posts
  FOR INSERT TO authenticated WITH CHECK (public.is_editor(auth.uid()));
CREATE POLICY "Editors update cms_blog_posts" ON public.cms_blog_posts
  FOR UPDATE TO authenticated USING (public.is_editor(auth.uid())) WITH CHECK (public.is_editor(auth.uid()));
CREATE POLICY "Editors delete cms_blog_posts" ON public.cms_blog_posts
  FOR DELETE TO authenticated USING (public.is_editor(auth.uid()));
CREATE TRIGGER cms_blog_posts_updated_at BEFORE UPDATE ON public.cms_blog_posts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();