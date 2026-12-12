CREATE TABLE public.site_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section_key text NOT NULL UNIQUE,
  content jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid
);

GRANT SELECT ON public.site_content TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.site_content TO authenticated;
GRANT ALL ON public.site_content TO service_role;

ALTER TABLE public.site_content ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read site_content"
  ON public.site_content
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Editors insert site_content"
  ON public.site_content
  FOR INSERT
  TO authenticated
  WITH CHECK ((select public.is_editor((select auth.uid()))));

CREATE POLICY "Editors update site_content"
  ON public.site_content
  FOR UPDATE
  TO authenticated
  USING ((select public.is_editor((select auth.uid()))))
  WITH CHECK ((select public.is_editor((select auth.uid()))));

CREATE POLICY "Editors delete site_content"
  ON public.site_content
  FOR DELETE
  TO authenticated
  USING ((select public.is_editor((select auth.uid()))));

CREATE TRIGGER site_content_updated_at
  BEFORE UPDATE ON public.site_content
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();