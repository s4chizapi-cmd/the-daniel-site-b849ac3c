GRANT SELECT, INSERT, UPDATE, DELETE ON public.courses TO authenticated;
GRANT SELECT ON public.courses TO anon;
GRANT ALL ON public.courses TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;

CREATE OR REPLACE FUNCTION public.claim_admin_role()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  requester_id uuid := auth.uid();
  requester_email text := auth.jwt() ->> 'email';
BEGIN
  IF requester_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  IF requester_email IN ('xbhishekh@gmail.com', 'just4abhii@gmail.com', 'workparsnoluse@gmail.com', 'zyrofit.my@gmail.com') THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (requester_id, 'admin'::public.app_role)
    ON CONFLICT (user_id, role) DO NOTHING;
    RETURN true;
  END IF;

  RETURN false;
END;
$function$;

REVOKE ALL ON FUNCTION public.claim_admin_role() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_admin_role() TO authenticated;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO anon, authenticated, service_role;

DROP POLICY IF EXISTS "Owners can claim admin role" ON public.user_roles;
CREATE POLICY "Owners can claim admin role"
ON public.user_roles FOR INSERT TO authenticated
WITH CHECK (
  auth.uid() = user_id
  AND role = 'admin'::public.app_role
  AND (auth.jwt() ->> 'email') IN ('xbhishekh@gmail.com', 'just4abhii@gmail.com', 'workparsnoluse@gmail.com', 'zyrofit.my@gmail.com')
);