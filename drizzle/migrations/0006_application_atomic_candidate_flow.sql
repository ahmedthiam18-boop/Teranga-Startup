-- Additive hardening: existing statuses, ownership policies and review_application remain unchanged.
-- Rollback: remove the new trigger/functions only; no existing columns or data are retired.
CREATE OR REPLACE FUNCTION public.application_input_guard() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE o public.opportunities;
BEGIN
  IF jsonb_typeof(NEW.criteria_answers) IS DISTINCT FROM 'object' OR octet_length(NEW.criteria_answers::text) > 30000 THEN RAISE EXCEPTION 'Réponses aux critères invalides'; END IF;
  IF EXISTS (SELECT 1 FROM jsonb_each(NEW.criteria_answers) x WHERE x.key !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' OR jsonb_typeof(x.value) <> 'boolean') THEN RAISE EXCEPTION 'Réponse à un critère invalide'; END IF;
  IF TG_OP = 'INSERT' OR (NEW.status='submitted' AND OLD.status='draft') THEN
    SELECT * INTO o FROM public.opportunities WHERE id=NEW.opportunity_id FOR SHARE;
    IF o.id IS NULL OR o.status <> 'published' OR (o.deadline IS NOT NULL AND o.deadline < (now() AT TIME ZONE 'Africa/Dakar')::date) THEN RAISE EXCEPTION 'Cette opportunité n''accepte plus de candidatures'; END IF;
  END IF;
  IF NEW.status='submitted' AND length(trim(NEW.pitch))=0 THEN RAISE EXCEPTION 'Renseignez votre motivation avant de soumettre'; END IF;
  IF TG_OP='UPDATE' AND OLD.status <> 'draft' THEN NEW.submitted_at:=OLD.submitted_at; END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.application_input_guard() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER application_input_guard BEFORE INSERT OR UPDATE ON public.applications FOR EACH ROW EXECUTE FUNCTION public.application_input_guard();

CREATE OR REPLACE FUNCTION public.save_candidate_application(p_id uuid, p_pitch text, p_answers jsonb, p_submit boolean DEFAULT false) RETURNS uuid LANGUAGE plpgsql SET search_path=public AS $$
DECLARE a public.applications;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Connexion requise'; END IF;
  SELECT * INTO a FROM public.applications WHERE id=p_id AND user_id=auth.uid() FOR UPDATE;
  IF a.id IS NULL THEN RAISE EXCEPTION 'Candidature introuvable'; END IF;
  IF a.status <> 'draft' THEN RAISE EXCEPTION 'Seul un brouillon peut être modifié'; END IF;
  IF p_pitch IS NULL OR length(p_pitch)>10000 OR p_answers IS NULL OR p_submit IS NULL THEN RAISE EXCEPTION 'Formulaire invalide'; END IF;
  IF EXISTS (SELECT 1 FROM jsonb_object_keys(p_answers) k WHERE NOT EXISTS (SELECT 1 FROM public.opportunity_criteria c WHERE c.opportunity_id=a.opportunity_id AND c.id::text=k)) THEN RAISE EXCEPTION 'Les critères ont changé. Rechargez la candidature'; END IF;
  UPDATE public.applications SET pitch=trim(p_pitch), criteria_answers=p_answers, status=CASE WHEN p_submit THEN 'submitted'::public.application_status ELSE 'draft'::public.application_status END WHERE id=a.id AND user_id=auth.uid();
  RETURN a.id;
END $$;
REVOKE ALL ON FUNCTION public.save_candidate_application(uuid,text,jsonb,boolean) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.save_candidate_application(uuid,text,jsonb,boolean) TO authenticated;
COMMENT ON FUNCTION public.save_candidate_application(uuid,text,jsonb,boolean) IS 'Invoker transaction: owner row lock, draft save/submit, existing guard and audit remain authoritative.';