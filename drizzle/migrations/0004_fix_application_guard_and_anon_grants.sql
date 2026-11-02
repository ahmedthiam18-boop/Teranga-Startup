CREATE OR REPLACE FUNCTION public.application_guard() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE reviewing boolean := coalesce(current_setting('teranga.review', true), '') = 'yes';
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.status <> 'draft' THEN RAISE EXCEPTION 'Une candidature commence toujours en brouillon'; END IF;
    NEW.user_id := auth.uid(); NEW.submitted_at := NULL; NEW.reviewed_by := NULL; NEW.review_note := '';
    NEW.created_at := now(); NEW.updated_at := now(); RETURN NEW;
  END IF;
  NEW.id := OLD.id; NEW.user_id := OLD.user_id; NEW.opportunity_id := OLD.opportunity_id; NEW.created_at := OLD.created_at;
  IF NOT reviewing THEN
    NEW.reviewed_by := OLD.reviewed_by; NEW.review_note := OLD.review_note;
    IF OLD.status <> 'draft' AND (NEW.pitch, NEW.criteria_answers) IS DISTINCT FROM (OLD.pitch, OLD.criteria_answers) THEN
      RAISE EXCEPTION 'Seul un brouillon peut être modifié'; END IF;
    IF NEW.status IS DISTINCT FROM OLD.status THEN
      IF OLD.status = 'draft' AND NEW.status = 'submitted' THEN
        IF NOT public.is_open_opportunity(OLD.opportunity_id) THEN RAISE EXCEPTION 'Cette opportunité n''accepte plus de candidatures'; END IF;
        NEW.submitted_at := now();
      ELSIF OLD.status IN ('submitted','under_review') AND NEW.status = 'withdrawn' THEN NULL;
      ELSE RAISE EXCEPTION 'Transition de candidature interdite'; END IF;
    ELSE NEW.submitted_at := OLD.submitted_at; END IF;
  END IF;
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    INSERT INTO public.application_events(application_id, from_status, to_status, actor_id, note)
    VALUES (OLD.id, OLD.status, NEW.status, auth.uid(), CASE WHEN reviewing THEN NEW.review_note ELSE '' END);
  END IF;
  NEW.updated_at := now(); RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.application_guard() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.favorites, public.applications, public.application_events FROM anon;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.opportunities, public.opportunity_criteria FROM anon;
REVOKE UPDATE, TRUNCATE, REFERENCES, TRIGGER ON public.favorites FROM authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.application_events FROM authenticated;