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