-- Additive guard: review mode is valid only for a database-confirmed administrator.
-- Existing RLS, roles and review_application are unchanged. Rollback: remove this trigger/function.
CREATE FUNCTION public.application_review_authority_guard() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
  IF coalesce(current_setting('teranga.review',true),'')='yes' AND NOT coalesce(public.has_role(auth.uid(),'admin'),false) THEN RAISE EXCEPTION 'Accès administrateur requis'; END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.application_review_authority_guard() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER application_00_review_authority BEFORE INSERT OR UPDATE ON public.applications FOR EACH ROW EXECUTE FUNCTION public.application_review_authority_guard();