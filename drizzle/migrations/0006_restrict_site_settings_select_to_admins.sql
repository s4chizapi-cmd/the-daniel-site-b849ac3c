DROP POLICY IF EXISTS "Settings viewable by everyone" ON public.site_settings;

REVOKE SELECT ON public.site_settings FROM anon;

CREATE POLICY "Only admins can view settings"
ON public.site_settings
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::public.app_role));