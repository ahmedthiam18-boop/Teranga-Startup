DROP POLICY offers_read ON public.commercial_offers;
CREATE POLICY offers_read ON public.commercial_offers FOR SELECT USING (true);
COMMENT ON TABLE public.commercial_offers IS 'Public tariff configuration only, including inactive keys to suppress policy defaults. Never store private commercial data here.';