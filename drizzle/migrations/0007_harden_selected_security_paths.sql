ALTER TABLE public.donations ADD COLUMN IF NOT EXISTS submitted_by uuid DEFAULT auth.uid();

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT _user_id IS NOT DISTINCT FROM auth.uid()
     AND EXISTS (
       SELECT 1
       FROM public.user_roles
       WHERE user_id = _user_id
         AND role = _role
     )
$$;

CREATE OR REPLACE FUNCTION public.is_editor(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT _user_id IS NOT DISTINCT FROM auth.uid()
     AND EXISTS (
       SELECT 1
       FROM public.user_roles
       WHERE user_id = _user_id
         AND role IN ('admin', 'editor')
     )
$$;

REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.is_editor(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_editor(uuid) TO authenticated, service_role;

REVOKE INSERT ON TABLE public.donations FROM anon, authenticated;
GRANT INSERT (reference_code, amount, donor_name, donor_email, donor_phone, wants_80g, donor_pan, donor_address, utr_number)
  ON TABLE public.donations TO anon, authenticated;
REVOKE UPDATE ON TABLE public.donations FROM authenticated;
GRANT UPDATE (status, verified_at, admin_notes) ON TABLE public.donations TO authenticated;

DROP POLICY IF EXISTS "Public can insert donations" ON public.donations;
CREATE POLICY "Public can insert donations"
  ON public.donations
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    length(trim(utr_number)) = 12
    AND trim(utr_number) ~ '^[0-9]{12}$'
    AND amount > 0
    AND status = 'pending_verification'
    AND verified_at IS NULL
    AND submitted_by IS NOT DISTINCT FROM auth.uid()
  );

DROP POLICY IF EXISTS "Admins can update donations" ON public.donations;
CREATE POLICY "Admins can update donations"
  ON public.donations
  FOR UPDATE
  TO authenticated
  USING (
    public.is_editor(auth.uid())
    AND submitted_by IS DISTINCT FROM auth.uid()
    AND lower(trim(donor_email)) IS DISTINCT FROM lower(trim(coalesce(auth.jwt() ->> 'email', '')))
  )
  WITH CHECK (
    public.is_editor(auth.uid())
    AND submitted_by IS DISTINCT FROM auth.uid()
    AND lower(trim(donor_email)) IS DISTINCT FROM lower(trim(coalesce(auth.jwt() ->> 'email', '')))
  );