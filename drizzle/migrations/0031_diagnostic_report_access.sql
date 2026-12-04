CREATE TABLE public.diagnostic_report_access (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  product_key text NOT NULL DEFAULT 'diagnostic_full_report',
  amount_fcfa integer NOT NULL CHECK (amount_fcfa >= 0),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','failed','refunded','cancelled')),
  provider text,
  provider_reference text,
  confirmation_method text CHECK (confirmation_method IN ('provider_webhook','admin_confirmation')),
  confirmed_by uuid,
  confirmed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT diagnostic_report_access_paid_confirmed CHECK (status <> 'paid' OR (confirmed_at IS NOT NULL AND confirmation_method IS NOT NULL)),
  CONSTRAINT diagnostic_report_access_provider_ref UNIQUE (provider, provider_reference)
);
CREATE INDEX diagnostic_report_access_user_idx ON public.diagnostic_report_access (user_id, created_at DESC);
COMMENT ON TABLE public.diagnostic_report_access IS 'Entitlements/transactions for the paid diagnostic report. Written only by service_role (verified webhook) or a future admin RPC; never by clients.';

GRANT SELECT ON public.diagnostic_report_access TO authenticated;
GRANT ALL ON public.diagnostic_report_access TO service_role;
ALTER TABLE public.diagnostic_report_access ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners and admins read report access"
ON public.diagnostic_report_access FOR SELECT TO authenticated
USING (user_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin')));