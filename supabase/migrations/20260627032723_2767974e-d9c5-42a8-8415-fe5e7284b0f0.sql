
CREATE TABLE IF NOT EXISTS public.course_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  order_id text NOT NULL UNIQUE,
  amount_inr numeric(10,2) NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  unlocked boolean NOT NULL DEFAULT false,
  txn_id text,
  utr text,
  payment_url text,
  customer_mobile text,
  gateway_response jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_course_payments_user ON public.course_payments(user_id);
CREATE INDEX IF NOT EXISTS idx_course_payments_course ON public.course_payments(course_id);
CREATE INDEX IF NOT EXISTS idx_course_payments_order ON public.course_payments(order_id);

GRANT SELECT ON public.course_payments TO authenticated;
GRANT ALL ON public.course_payments TO service_role;

ALTER TABLE public.course_payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own payments"
  ON public.course_payments FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins view all payments"
  ON public.course_payments FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER trg_course_payments_updated_at
  BEFORE UPDATE ON public.course_payments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Atomic unlock function. Webhook handlers call this AFTER verifying with ZapUPI's order-status API.
CREATE OR REPLACE FUNCTION public.unlock_course_zapupi(
  p_order_id text,
  p_txn_id text,
  p_utr text,
  p_gateway_response jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_payment record;
BEGIN
  -- Advisory lock to serialize concurrent webhook deliveries for same order
  PERFORM pg_advisory_xact_lock(hashtext(p_order_id));

  SELECT * INTO v_payment
  FROM public.course_payments
  WHERE order_id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('unlocked', false, 'reason', 'order_not_found');
  END IF;

  IF v_payment.unlocked THEN
    RETURN jsonb_build_object('unlocked', false, 'duplicate', true,
      'course_id', v_payment.course_id, 'user_id', v_payment.user_id);
  END IF;

  UPDATE public.course_payments
  SET status = 'success',
      unlocked = true,
      txn_id = COALESCE(p_txn_id, txn_id),
      utr = COALESCE(p_utr, utr),
      gateway_response = COALESCE(p_gateway_response, gateway_response),
      updated_at = now()
  WHERE order_id = p_order_id;

  INSERT INTO public.enrollments (user_id, course_id)
  VALUES (v_payment.user_id, v_payment.course_id)
  ON CONFLICT (user_id, course_id) DO NOTHING;

  RETURN jsonb_build_object(
    'unlocked', true,
    'course_id', v_payment.course_id,
    'user_id', v_payment.user_id
  );
END;
$$;

REVOKE ALL ON FUNCTION public.unlock_course_zapupi(text, text, text, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.unlock_course_zapupi(text, text, text, jsonb) TO service_role;
