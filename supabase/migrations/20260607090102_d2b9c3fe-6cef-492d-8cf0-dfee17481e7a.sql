DROP POLICY IF EXISTS "Only admins can insert roles" ON public.user_roles;
CREATE POLICY "Owners can claim admin role"
ON public.user_roles FOR INSERT TO authenticated
WITH CHECK (
  auth.uid() = user_id
  AND role = 'admin'::public.app_role
  AND (auth.jwt() ->> 'email') IN ('xbhishekh@gmail.com', 'just4abhii@gmail.com', 'workparsnoluse@gmail.com')
);

CREATE POLICY "Admins can assign roles"
ON public.user_roles FOR INSERT TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

REVOKE ALL ON FUNCTION public.claim_admin_role() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.sync_my_enrollments() FROM PUBLIC, anon, authenticated;