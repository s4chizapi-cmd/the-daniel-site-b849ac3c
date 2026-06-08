INSERT INTO public.site_settings (key, value)
VALUES ('payment_qr_url', '/__l5e/assets-v1/2bfebe04-7460-4521-a42a-418f664b1686/payment-qr.jpg')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;

UPDATE public.site_settings
SET value = 'organicsmm@upi'
WHERE key = 'upi_id' AND (value IS NULL OR value = '');