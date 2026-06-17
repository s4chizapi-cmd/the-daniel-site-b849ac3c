
-- 1. user_devices: one locked device per user
CREATE TABLE public.user_devices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  device_fingerprint text NOT NULL,
  user_agent text,
  ip_address text,
  locked_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.user_devices TO authenticated;
GRANT ALL ON public.user_devices TO service_role;
ALTER TABLE public.user_devices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own device" ON public.user_devices
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admins view all devices" ON public.user_devices
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage devices" ON public.user_devices
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER user_devices_updated_at BEFORE UPDATE ON public.user_devices
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 2. login_attempts: audit log
CREATE TABLE public.login_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  email text,
  device_fingerprint text NOT NULL,
  user_agent text,
  ip_address text,
  status text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.login_attempts TO authenticated;
GRANT ALL ON public.login_attempts TO service_role;
ALTER TABLE public.login_attempts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own attempts" ON public.login_attempts
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admins view all attempts" ON public.login_attempts
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE INDEX idx_login_attempts_user ON public.login_attempts(user_id, created_at DESC);

-- 3. banned_users
CREATE TABLE public.banned_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  reason text NOT NULL DEFAULT 'multiple_device_attempts',
  banned_at timestamptz NOT NULL DEFAULT now(),
  banned_by uuid REFERENCES auth.users(id) ON DELETE SET NULL
);

GRANT SELECT ON public.banned_users TO authenticated;
GRANT ALL ON public.banned_users TO service_role;
ALTER TABLE public.banned_users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users see own ban" ON public.banned_users
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admins view bans" ON public.banned_users
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage bans" ON public.banned_users
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 4. Core function: check and lock device
CREATE OR REPLACE FUNCTION public.check_and_lock_device(
  _device_fingerprint text,
  _user_agent text DEFAULT NULL,
  _ip_address text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _user_id uuid := auth.uid();
  _email text := auth.jwt() ->> 'email';
  _existing_fp text;
  _is_banned boolean;
  _mismatch_count int;
BEGIN
  IF _user_id IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_authenticated');
  END IF;

  -- Already banned?
  SELECT EXISTS(SELECT 1 FROM public.banned_users WHERE user_id = _user_id) INTO _is_banned;
  IF _is_banned THEN
    INSERT INTO public.login_attempts(user_id, email, device_fingerprint, user_agent, ip_address, status)
    VALUES (_user_id, _email, _device_fingerprint, _user_agent, _ip_address, 'banned');
    RETURN jsonb_build_object('ok', false, 'reason', 'banned');
  END IF;

  -- Admins bypass device lock
  IF public.has_role(_user_id, 'admin') THEN
    INSERT INTO public.login_attempts(user_id, email, device_fingerprint, user_agent, ip_address, status)
    VALUES (_user_id, _email, _device_fingerprint, _user_agent, _ip_address, 'admin_bypass');
    RETURN jsonb_build_object('ok', true, 'reason', 'admin');
  END IF;

  SELECT device_fingerprint INTO _existing_fp FROM public.user_devices WHERE user_id = _user_id;

  -- First login: lock device
  IF _existing_fp IS NULL THEN
    INSERT INTO public.user_devices(user_id, device_fingerprint, user_agent, ip_address)
    VALUES (_user_id, _device_fingerprint, _user_agent, _ip_address);
    INSERT INTO public.login_attempts(user_id, email, device_fingerprint, user_agent, ip_address, status)
    VALUES (_user_id, _email, _device_fingerprint, _user_agent, _ip_address, 'locked');
    RETURN jsonb_build_object('ok', true, 'reason', 'device_locked');
  END IF;

  -- Same device: allow
  IF _existing_fp = _device_fingerprint THEN
    UPDATE public.user_devices SET updated_at = now(), ip_address = _ip_address
    WHERE user_id = _user_id;
    INSERT INTO public.login_attempts(user_id, email, device_fingerprint, user_agent, ip_address, status)
    VALUES (_user_id, _email, _device_fingerprint, _user_agent, _ip_address, 'success');
    RETURN jsonb_build_object('ok', true, 'reason', 'matched');
  END IF;

  -- Mismatch: log and possibly ban
  INSERT INTO public.login_attempts(user_id, email, device_fingerprint, user_agent, ip_address, status)
  VALUES (_user_id, _email, _device_fingerprint, _user_agent, _ip_address, 'blocked');

  SELECT COUNT(*) INTO _mismatch_count
  FROM public.login_attempts
  WHERE user_id = _user_id AND status = 'blocked'
    AND created_at > now() - interval '24 hours';

  IF _mismatch_count >= 3 THEN
    INSERT INTO public.banned_users(user_id, reason)
    VALUES (_user_id, 'multiple_device_attempts')
    ON CONFLICT (user_id) DO NOTHING;
    RETURN jsonb_build_object('ok', false, 'reason', 'banned_now');
  END IF;

  RETURN jsonb_build_object(
    'ok', false,
    'reason', 'device_mismatch',
    'attempts_left', 3 - _mismatch_count
  );
END;
$$;

-- 5. Admin unban
CREATE OR REPLACE FUNCTION public.admin_unban_user(target_user uuid, reset_device boolean DEFAULT true)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;
  DELETE FROM public.banned_users WHERE user_id = target_user;
  IF reset_device THEN
    DELETE FROM public.user_devices WHERE user_id = target_user;
    DELETE FROM public.login_attempts WHERE user_id = target_user AND status = 'blocked';
  END IF;
END;
$$;

-- 6. Admin reset device only
CREATE OR REPLACE FUNCTION public.admin_reset_device(target_user uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;
  DELETE FROM public.user_devices WHERE user_id = target_user;
  DELETE FROM public.login_attempts WHERE user_id = target_user AND status = 'blocked';
END;
$$;

-- 7. Admin list bans + devices
CREATE OR REPLACE FUNCTION public.admin_list_bans()
RETURNS TABLE(user_id uuid, email text, reason text, banned_at timestamptz, has_device boolean)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;
  RETURN QUERY
  SELECT b.user_id, u.email::text, b.reason, b.banned_at,
    EXISTS(SELECT 1 FROM public.user_devices d WHERE d.user_id = b.user_id)
  FROM public.banned_users b
  JOIN auth.users u ON u.id = b.user_id
  ORDER BY b.banned_at DESC;
END;
$$;
