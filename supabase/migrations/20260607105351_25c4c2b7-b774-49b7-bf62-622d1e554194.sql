
CREATE OR REPLACE FUNCTION public.admin_list_users()
RETURNS TABLE (user_id uuid, email text, created_at timestamptz, is_admin boolean, enrollment_count bigint)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin'::app_role) THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;
  RETURN QUERY
  SELECT u.id, u.email::text, u.created_at,
         EXISTS(SELECT 1 FROM public.user_roles ur WHERE ur.user_id = u.id AND ur.role='admin'::app_role) AS is_admin,
         (SELECT COUNT(*) FROM public.enrollments e WHERE e.user_id = u.id) AS enrollment_count
  FROM auth.users u
  ORDER BY u.created_at DESC;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_set_admin_role(target_user uuid, make_admin boolean)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin'::app_role) THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;
  IF make_admin THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (target_user, 'admin'::app_role)
    ON CONFLICT (user_id, role) DO NOTHING;
  ELSE
    DELETE FROM public.user_roles WHERE user_id = target_user AND role = 'admin'::app_role;
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_enroll_user(target_user uuid, target_course uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin'::app_role) THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;
  INSERT INTO public.enrollments (user_id, course_id) VALUES (target_user, target_course)
  ON CONFLICT (user_id, course_id) DO NOTHING;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_unenroll_user(target_user uuid, target_course uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin'::app_role) THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;
  DELETE FROM public.enrollments WHERE user_id = target_user AND course_id = target_course;
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_list_users() TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_set_admin_role(uuid, boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_enroll_user(uuid, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_unenroll_user(uuid, uuid) TO authenticated;
