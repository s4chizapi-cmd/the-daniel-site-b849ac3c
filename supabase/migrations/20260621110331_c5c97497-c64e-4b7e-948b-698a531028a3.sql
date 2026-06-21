CREATE OR REPLACE FUNCTION public.admin_recent_email_log(limit_count integer DEFAULT 50)
RETURNS TABLE(
  message_id text,
  template_name text,
  recipient_email text,
  status text,
  error_message text,
  created_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin'::app_role) THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;

  RETURN QUERY
  SELECT DISTINCT ON (l.message_id)
    l.message_id,
    l.template_name,
    l.recipient_email,
    l.status,
    l.error_message,
    l.created_at
  FROM public.email_send_log l
  WHERE l.message_id IS NOT NULL
  ORDER BY l.message_id, l.created_at DESC
  LIMIT limit_count;
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_recent_email_log(integer) TO authenticated;