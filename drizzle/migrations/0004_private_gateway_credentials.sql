CREATE TABLE public.payment_gateway_credentials (provider text PRIMARY KEY CHECK (provider IN ('zapupi','oxapay')), encrypted_credentials text NOT NULL, enabled boolean NOT NULL DEFAULT false, updated_by uuid NOT NULL, updated_at timestamptz NOT NULL DEFAULT now());
REVOKE ALL ON public.payment_gateway_credentials FROM anon, authenticated;
GRANT ALL ON public.payment_gateway_credentials TO service_role;
ALTER TABLE public.payment_gateway_credentials ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.payment_gateway_credentials IS 'Encrypted payment credentials; server-only access after admin authorization. Never return ciphertext or credentials to clients.';