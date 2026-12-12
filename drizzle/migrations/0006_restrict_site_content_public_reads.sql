DROP POLICY IF EXISTS "Public can read site_content" ON public.site_content;

CREATE POLICY "Public can read public site_content"
  ON public.site_content
  FOR SELECT
  TO anon
  USING (section_key IN ('hero', 'about', 'stats', 'donate_details', 'contact_info', 'shop_config'));

CREATE POLICY "Authenticated can read public site_content"
  ON public.site_content
  FOR SELECT
  TO authenticated
  USING (
    section_key IN ('hero', 'about', 'stats', 'donate_details', 'contact_info', 'shop_config')
    OR (SELECT public.is_editor((SELECT auth.uid())))
  );