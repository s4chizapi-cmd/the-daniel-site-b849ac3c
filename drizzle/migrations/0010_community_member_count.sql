CREATE OR REPLACE FUNCTION public.community_member_count()
RETURNS bigint
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT count(*) FROM auth.users u
  WHERE (u.email_confirmed_at IS NOT NULL OR u.phone_confirmed_at IS NOT NULL)
    AND NOT EXISTS (SELECT 1 FROM public.banned_users b WHERE b.user_id = u.id);
$$;
REVOKE ALL ON FUNCTION public.community_member_count() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.community_member_count() TO anon, authenticated, service_role;
COMMENT ON FUNCTION public.community_member_count() IS 'Aggregate eligible community members only. Confirmed accounts are automatic members; banned accounts are excluded. No private account data is returned.';