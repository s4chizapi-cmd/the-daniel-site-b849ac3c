CREATE OR REPLACE FUNCTION public.broadcast_class_reminder(
  p_subject text,
  p_html text,
  p_text text,
  p_label text DEFAULT 'class-reminder'
)
RETURNS TABLE(queued int, skipped int)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  u record;
  v_token text;
  v_msg_id uuid;
  v_payload jsonb;
  v_queued int := 0;
  v_skipped int := 0;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin'::app_role) THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;

  FOR u IN
    SELECT id, lower(email) AS email
    FROM auth.users
    WHERE email IS NOT NULL AND email LIKE '%@%'
  LOOP
    -- skip suppressed
    IF EXISTS (SELECT 1 FROM public.suppressed_emails s WHERE s.email = u.email) THEN
      v_skipped := v_skipped + 1;
      CONTINUE;
    END IF;

    -- get or create unsubscribe token
    SELECT token INTO v_token FROM public.email_unsubscribe_tokens t
      WHERE t.email = u.email AND t.used_at IS NULL;
    IF v_token IS NULL OR length(v_token) = 0 THEN
      v_token := encode(gen_random_bytes(32), 'hex');
      INSERT INTO public.email_unsubscribe_tokens (token, email)
      VALUES (v_token, u.email)
      ON CONFLICT (email) DO UPDATE SET token = EXCLUDED.token, used_at = NULL;
    END IF;

    v_msg_id := gen_random_uuid();

    INSERT INTO public.email_send_log (message_id, template_name, recipient_email, status)
    VALUES (v_msg_id::text, p_label, u.email, 'pending');

    v_payload := jsonb_build_object(
      'message_id', v_msg_id::text,
      'to', u.email,
      'from', 'the-daniel-site <noreply@thedaniel.site>',
      'sender_domain', 'notify.thedaniel.site',
      'subject', p_subject,
      'html', p_html,
      'text', p_text,
      'purpose', 'transactional',
      'label', p_label,
      'idempotency_key', 'broadcast-class2-' || u.email,
      'unsubscribe_token', v_token,
      'queued_at', now()
    );

    PERFORM public.enqueue_email('transactional_emails', v_payload);
    v_queued := v_queued + 1;
  END LOOP;

  queued := v_queued;
  skipped := v_skipped;
  RETURN NEXT;
END;
$$;

REVOKE ALL ON FUNCTION public.broadcast_class_reminder(text,text,text,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.broadcast_class_reminder(text,text,text,text) TO authenticated;