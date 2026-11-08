ALTER TABLE public.course_payments ADD COLUMN IF NOT EXISTS provider text NOT NULL DEFAULT 'zapupi', ADD COLUMN IF NOT EXISTS provider_payment_id text, ADD COLUMN IF NOT EXISTS currency text NOT NULL DEFAULT 'INR';
CREATE UNIQUE INDEX IF NOT EXISTS course_payments_provider_reference_unique ON public.course_payments(provider, provider_payment_id) WHERE provider_payment_id IS NOT NULL;
GRANT SELECT ON public.course_payments TO authenticated;
GRANT ALL ON public.course_payments TO service_role;
CREATE OR REPLACE FUNCTION public.unlock_verified_course_payment(p_order_id text, p_provider text, p_verified jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_payment public.course_payments%ROWTYPE;
BEGIN
 SELECT * INTO v_payment FROM public.course_payments WHERE order_id=p_order_id AND provider=p_provider FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Payment not found'; END IF;
 IF p_verified->>'status' <> 'paid' OR p_verified->>'order_id' IS DISTINCT FROM v_payment.order_id OR p_verified->>'currency' IS DISTINCT FROM v_payment.currency OR (p_verified->>'amount')::numeric IS DISTINCT FROM v_payment.amount_inr OR (p_provider='oxapay' AND p_verified->>'provider_payment_id' IS DISTINCT FROM v_payment.provider_payment_id) THEN RAISE EXCEPTION 'Payment verification mismatch'; END IF;
 IF v_payment.unlocked THEN RETURN jsonb_build_object('unlocked',true,'course_id',v_payment.course_id,'duplicate',true); END IF;
 INSERT INTO public.enrollments(user_id,course_id) VALUES(v_payment.user_id,v_payment.course_id) ON CONFLICT(user_id,course_id) DO NOTHING;
 UPDATE public.course_payments SET status='success', unlocked=true, txn_id=COALESCE(p_verified->>'txn_id',txn_id), utr=COALESCE(p_verified->>'utr',utr), gateway_response=p_verified WHERE id=v_payment.id;
 RETURN jsonb_build_object('unlocked',true,'course_id',v_payment.course_id);
END; $$;
REVOKE ALL ON FUNCTION public.unlock_verified_course_payment(text,text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.unlock_verified_course_payment(text,text,jsonb) TO service_role;
COMMENT ON FUNCTION public.unlock_course_zapupi(text,text,text,jsonb) IS 'DEPRECATED: new checkout uses unlock_verified_course_payment with provider/order/amount/currency checks.';
COMMENT ON TABLE public.payment_requests IS 'DEPRECATED: legacy manual payment history; new course purchases use verified gateway course_payments.';