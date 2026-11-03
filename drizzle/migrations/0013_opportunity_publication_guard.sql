-- Durcissement publication des opportunités (additif). 0 opportunité existante.
-- Réversible : DROP TRIGGER opportunities_guard ON public.opportunities; DROP TRIGGER opportunity_criteria_guard ON public.opportunity_criteria;
--   DROP FUNCTION public.opportunities_guard(), public.opportunity_criteria_guard(), public.set_opportunity_status(uuid, public.opportunity_status);

CREATE FUNCTION public.opportunities_guard() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    NEW.status := 'draft';
    RETURN NEW;
  END IF;
  IF NEW.status IS DISTINCT FROM OLD.status AND coalesce(current_setting('teranga.opp_transition', true), '') <> 'on' THEN
    RAISE EXCEPTION 'Statut modifiable uniquement par set_opportunity_status' USING ERRCODE = '42501';
  END IF;
  IF OLD.status = 'published' AND NEW.status = 'published' AND
     (NEW.title, NEW.organization, NEW.type, NEW.sector, NEW.region, NEW.summary, NEW.amount_text, NEW.deadline, NEW.official_url, NEW.source, NEW.verified_at)
     IS DISTINCT FROM
     (OLD.title, OLD.organization, OLD.type, OLD.sector, OLD.region, OLD.summary, OLD.amount_text, OLD.deadline, OLD.official_url, OLD.source, OLD.verified_at) THEN
    RAISE EXCEPTION 'Opportunité publiée : repassez-la en brouillon pour la modifier' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER opportunities_guard BEFORE INSERT OR UPDATE ON public.opportunities
  FOR EACH ROW EXECUTE FUNCTION public.opportunities_guard();

CREATE FUNCTION public.opportunity_criteria_guard() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE v_id uuid := CASE WHEN TG_OP = 'DELETE' THEN OLD.opportunity_id ELSE NEW.opportunity_id END;
BEGIN
  IF EXISTS (SELECT 1 FROM public.opportunities WHERE id = v_id AND status = 'published') THEN
    RAISE EXCEPTION 'Opportunité publiée : repassez-la en brouillon pour modifier ses critères' USING ERRCODE = '23514';
  END IF;
  RETURN CASE WHEN TG_OP = 'DELETE' THEN OLD ELSE NEW END;
END $$;
CREATE TRIGGER opportunity_criteria_guard BEFORE INSERT OR UPDATE OR DELETE ON public.opportunity_criteria
  FOR EACH ROW EXECUTE FUNCTION public.opportunity_criteria_guard();

-- Transition atomique : rôle, verrou, transition explicite, invariant de publication et UPDATE dans une seule transaction.
CREATE FUNCTION public.set_opportunity_status(p_id uuid, p_to public.opportunity_status)
RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE o public.opportunities; v_criteria integer;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Accès réservé aux administrateurs' USING ERRCODE = '42501';
  END IF;
  SELECT * INTO o FROM public.opportunities WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Opportunité introuvable'; END IF;
  IF NOT (
    (o.status = 'draft' AND p_to IN ('published','archived')) OR
    (o.status = 'published' AND p_to IN ('draft','archived')) OR
    (o.status = 'archived' AND p_to IN ('draft','published'))) THEN
    RAISE EXCEPTION 'Changement de statut non autorisé' USING ERRCODE = '23514';
  END IF;
  IF p_to = 'published' THEN
    SELECT count(*) INTO v_criteria FROM public.opportunity_criteria WHERE opportunity_id = p_id AND btrim(label) <> '';
    IF btrim(o.title) = '' OR btrim(o.organization) = '' OR char_length(btrim(o.summary)) < 20
       OR btrim(o.source) = '' OR o.verified_at IS NULL OR o.verified_at > now()
       OR (o.official_url IS NOT NULL AND o.official_url !~ '^https?://')
       OR (o.deadline IS NOT NULL AND o.deadline < current_date)
       OR v_criteria = 0 THEN
      RAISE EXCEPTION 'Publication impossible : titre, organisme, résumé (20 caractères), source, date de vérification passée, lien http(s), date limite non dépassée et au moins un critère requis' USING ERRCODE = '23514';
    END IF;
  END IF;
  PERFORM set_config('teranga.opp_transition', 'on', true);
  UPDATE public.opportunities SET status = p_to WHERE id = p_id;
  PERFORM set_config('teranga.opp_transition', 'off', true);
END $$;
REVOKE ALL ON FUNCTION public.set_opportunity_status(uuid, public.opportunity_status) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_opportunity_status(uuid, public.opportunity_status) TO authenticated;