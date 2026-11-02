CREATE TYPE public.opportunity_type AS ENUM ('Financement','Appel à projets','Formation','Concours','Incubation','Accompagnement');
CREATE TYPE public.opportunity_status AS ENUM ('draft','published','archived');
CREATE TYPE public.application_status AS ENUM ('draft','submitted','under_review','accepted','rejected','withdrawn');

CREATE TABLE public.opportunities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (length(trim(title)) BETWEEN 3 AND 200),
  organization text NOT NULL CHECK (length(trim(organization)) BETWEEN 2 AND 200),
  type public.opportunity_type NOT NULL,
  sector text NOT NULL DEFAULT '' CHECK (length(sector) <= 100),
  region text NOT NULL DEFAULT 'Sénégal' CHECK (length(region) <= 100),
  summary text NOT NULL DEFAULT '' CHECK (length(summary) <= 5000),
  amount_text text CHECK (length(amount_text) <= 200),
  deadline date,
  official_url text CHECK (official_url IS NULL OR official_url ~ '^https?://'),
  source text NOT NULL DEFAULT '' CHECK (length(source) <= 500),
  verified_at timestamptz,
  status public.opportunity_status NOT NULL DEFAULT 'draft',
  created_by uuid NOT NULL DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.opportunities TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.opportunities TO authenticated;
GRANT ALL ON public.opportunities TO service_role;
ALTER TABLE public.opportunities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Lecture des opportunités publiées" ON public.opportunities FOR SELECT TO anon, authenticated USING (status = 'published');
CREATE POLICY "Admins gèrent les opportunités" ON public.opportunities FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE INDEX opportunities_status_deadline_idx ON public.opportunities(status, deadline);

CREATE TABLE public.opportunity_criteria (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_id uuid NOT NULL REFERENCES public.opportunities(id) ON DELETE CASCADE,
  label text NOT NULL CHECK (length(trim(label)) BETWEEN 2 AND 500),
  position integer NOT NULL DEFAULT 0
);
GRANT SELECT ON public.opportunity_criteria TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.opportunity_criteria TO authenticated;
GRANT ALL ON public.opportunity_criteria TO service_role;
ALTER TABLE public.opportunity_criteria ENABLE ROW LEVEL SECURITY;

CREATE FUNCTION public.is_open_opportunity(_id uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.opportunities WHERE id = _id AND status = 'published' AND (deadline IS NULL OR deadline >= (now() AT TIME ZONE 'Africa/Dakar')::date)) $$;
CREATE FUNCTION public.is_published_opportunity(_id uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.opportunities WHERE id = _id AND status = 'published') $$;
REVOKE EXECUTE ON FUNCTION public.is_open_opportunity(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.is_published_opportunity(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_open_opportunity(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_published_opportunity(uuid) TO authenticated, anon;

CREATE POLICY "Lecture des critères publiés" ON public.opportunity_criteria FOR SELECT TO anon, authenticated USING (public.is_published_opportunity(opportunity_id));
CREATE POLICY "Admins gèrent les critères" ON public.opportunity_criteria FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE TABLE public.favorites (
  user_id uuid NOT NULL DEFAULT auth.uid(),
  opportunity_id uuid NOT NULL REFERENCES public.opportunities(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, opportunity_id)
);
GRANT SELECT, INSERT, DELETE ON public.favorites TO authenticated;
GRANT ALL ON public.favorites TO service_role;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Voir ses favoris" ON public.favorites FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Ajouter un favori publié" ON public.favorites FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid() AND public.is_published_opportunity(opportunity_id));
CREATE POLICY "Retirer ses favoris" ON public.favorites FOR DELETE TO authenticated USING (user_id = auth.uid());

CREATE TABLE public.applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  opportunity_id uuid NOT NULL REFERENCES public.opportunities(id) ON DELETE RESTRICT,
  status public.application_status NOT NULL DEFAULT 'draft',
  pitch text NOT NULL DEFAULT '' CHECK (length(pitch) <= 10000),
  criteria_answers jsonb NOT NULL DEFAULT '{}'::jsonb,
  submitted_at timestamptz,
  reviewed_by uuid,
  review_note text NOT NULL DEFAULT '' CHECK (length(review_note) <= 4000),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, opportunity_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.applications TO authenticated;
GRANT ALL ON public.applications TO service_role;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Voir ses candidatures" ON public.applications FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "Créer sa candidature" ON public.applications FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid() AND status = 'draft' AND public.is_open_opportunity(opportunity_id));
CREATE POLICY "Modifier sa candidature" ON public.applications FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Supprimer son brouillon" ON public.applications FOR DELETE TO authenticated USING (user_id = auth.uid() AND status = 'draft');

CREATE TABLE public.application_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
  from_status public.application_status,
  to_status public.application_status NOT NULL,
  actor_id uuid,
  note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.application_events TO authenticated;
GRANT ALL ON public.application_events TO service_role;
ALTER TABLE public.application_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Voir l'historique de ses candidatures" ON public.application_events FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin') OR EXISTS (SELECT 1 FROM public.applications a WHERE a.id = application_id AND a.user_id = auth.uid()));

CREATE FUNCTION public.opportunities_touch() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN NEW.created_by := COALESCE(auth.uid(), NEW.created_by);
  ELSE NEW.created_by := OLD.created_by; NEW.created_at := OLD.created_at; END IF;
  NEW.updated_at := now(); RETURN NEW;
END $$;
CREATE TRIGGER opportunities_touch BEFORE INSERT OR UPDATE ON public.opportunities FOR EACH ROW EXECUTE FUNCTION public.opportunities_touch();

CREATE FUNCTION public.application_guard() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE reviewing boolean := current_setting('teranga.review', true) = 'yes';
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
CREATE TRIGGER application_guard BEFORE INSERT OR UPDATE ON public.applications FOR EACH ROW EXECUTE FUNCTION public.application_guard();

CREATE FUNCTION public.application_created_event() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN INSERT INTO public.application_events(application_id, from_status, to_status, actor_id) VALUES (NEW.id, NULL, NEW.status, auth.uid()); RETURN NEW; END $$;
CREATE TRIGGER application_created_event AFTER INSERT ON public.applications FOR EACH ROW EXECUTE FUNCTION public.application_created_event();

CREATE FUNCTION public.review_application(p_application_id uuid, p_decision public.application_status, p_note text DEFAULT '') RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE a public.applications;
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Accès administrateur requis'; END IF;
  IF p_decision NOT IN ('under_review','accepted','rejected') THEN RAISE EXCEPTION 'Décision invalide'; END IF;
  IF length(coalesce(p_note,'')) > 4000 THEN RAISE EXCEPTION 'Note trop longue'; END IF;
  IF p_decision = 'rejected' AND length(trim(coalesce(p_note,''))) = 0 THEN RAISE EXCEPTION 'Motif requis pour un refus'; END IF;
  SELECT * INTO a FROM public.applications WHERE id = p_application_id FOR UPDATE;
  IF a.id IS NULL THEN RAISE EXCEPTION 'Candidature introuvable'; END IF;
  IF NOT ((a.status = 'submitted' AND p_decision IN ('under_review','accepted','rejected')) OR (a.status = 'under_review' AND p_decision IN ('accepted','rejected'))) THEN
    RAISE EXCEPTION 'Transition de candidature interdite'; END IF;
  PERFORM set_config('teranga.review','yes',true);
  UPDATE public.applications SET status = p_decision, reviewed_by = auth.uid(), review_note = coalesce(p_note,'') WHERE id = p_application_id;
  PERFORM set_config('teranga.review','',true);
END $$;
REVOKE EXECUTE ON FUNCTION public.review_application(uuid, public.application_status, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.review_application(uuid, public.application_status, text) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.application_guard() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.application_created_event() FROM PUBLIC, anon, authenticated;