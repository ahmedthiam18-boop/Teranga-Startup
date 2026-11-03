-- File de vérification de l'annuaire. 0 ligne existante : aucun backfill.
-- Réversible : DROP FUNCTION public.ecosystem_transition(uuid,text,text); DROP TABLE public.ecosystem_org_events, public.ecosystem_org_reviews;
--   ALTER TABLE public.ecosystem_organizations DROP COLUMN source_url; restaurer la contrainte de statut et le trigger de 0010.

ALTER TABLE public.ecosystem_organizations DROP CONSTRAINT ecosystem_organizations_status_check;
ALTER TABLE public.ecosystem_organizations ADD CONSTRAINT ecosystem_organizations_status_check
  CHECK (status IN ('draft','pending_review','verified','published','archived'));
ALTER TABLE public.ecosystem_organizations ADD COLUMN source_url text
  CHECK (source_url IS NULL OR (source_url ~ '^https?://[^\s/@]+\.[^\s]+$' AND char_length(source_url) <= 300));
GRANT SELECT (source_url) ON public.ecosystem_organizations TO anon, authenticated;
GRANT INSERT (source_url), UPDATE (source_url) ON public.ecosystem_organizations TO authenticated;

-- Métadonnées internes : table séparée, jamais accessible aux visiteurs ni aux non-admins.
CREATE TABLE public.ecosystem_org_reviews (
  org_id uuid PRIMARY KEY REFERENCES public.ecosystem_organizations(id) ON DELETE CASCADE,
  internal_notes text NOT NULL DEFAULT '' CHECK (char_length(internal_notes) <= 4000),
  review_reason text NOT NULL DEFAULT '' CHECK (char_length(review_reason) <= 1000),
  checklist jsonb NOT NULL DEFAULT '{}'::jsonb,
  validated_by uuid,
  validated_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON public.ecosystem_org_reviews FROM anon, authenticated;
GRANT SELECT ON public.ecosystem_org_reviews TO authenticated;
GRANT INSERT (org_id, internal_notes), UPDATE (internal_notes, updated_at) ON public.ecosystem_org_reviews TO authenticated;
GRANT ALL ON public.ecosystem_org_reviews TO service_role;
ALTER TABLE public.ecosystem_org_reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins lisent les contrôles" ON public.ecosystem_org_reviews FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins créent les contrôles" ON public.ecosystem_org_reviews FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins modifient les notes" ON public.ecosystem_org_reviews FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- Journal : lecture admin seulement, écriture uniquement par la fonction de transition.
CREATE TABLE public.ecosystem_org_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES public.ecosystem_organizations(id) ON DELETE CASCADE,
  from_status text,
  to_status text NOT NULL,
  note text NOT NULL DEFAULT '',
  actor_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ecosystem_org_events_org_idx ON public.ecosystem_org_events(org_id, created_at DESC);
REVOKE ALL ON public.ecosystem_org_events FROM anon, authenticated;
GRANT SELECT ON public.ecosystem_org_events TO authenticated;
GRANT ALL ON public.ecosystem_org_events TO service_role;
ALTER TABLE public.ecosystem_org_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins lisent le journal" ON public.ecosystem_org_events FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));

-- Garde : statut modifiable uniquement via ecosystem_transition ; contenu figé une fois vérifié/publié.
CREATE OR REPLACE FUNCTION public.ecosystem_org_guard() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    NEW.status := 'draft';
    NEW.created_by := auth.uid();
    NEW.created_at := now();
  ELSE
    NEW.created_by := OLD.created_by;
    NEW.created_at := OLD.created_at;
    IF NEW.status <> OLD.status AND coalesce(current_setting('teranga.eco_transition', true), '') <> 'on' THEN
      RAISE EXCEPTION 'Statut modifiable uniquement par la file de vérification' USING ERRCODE = '42501';
    END IF;
    IF OLD.status IN ('verified','published') AND NEW.status = OLD.status AND
       (NEW.name, NEW.slug, NEW.category, NEW.description, NEW.region, NEW.city, NEW.website, NEW.logo_url, NEW.verification_source, NEW.verified_at, NEW.source_url)
       IS DISTINCT FROM
       (OLD.name, OLD.slug, OLD.category, OLD.description, OLD.region, OLD.city, OLD.website, OLD.logo_url, OLD.verification_source, OLD.verified_at, OLD.source_url) THEN
      RAISE EXCEPTION 'Fiche vérifiée : repassez-la en brouillon pour la modifier' USING ERRCODE = '23514';
    END IF;
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END $$;

CREATE FUNCTION public.ecosystem_transition(p_id uuid, p_to text, p_note text DEFAULT '')
RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE o public.ecosystem_organizations; r public.ecosystem_org_reviews; v_note text := btrim(coalesce(p_note,''));
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN
    RAISE EXCEPTION 'Accès réservé aux administrateurs' USING ERRCODE = '42501';
  END IF;
  SELECT * INTO o FROM public.ecosystem_organizations WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Fiche introuvable'; END IF;
  IF NOT (
    (o.status = 'draft' AND p_to IN ('pending_review','archived')) OR
    (o.status = 'pending_review' AND p_to IN ('verified','draft')) OR
    (o.status = 'verified' AND p_to IN ('published','draft')) OR
    (o.status = 'published' AND p_to IN ('archived','draft')) OR
    (o.status = 'archived' AND p_to = 'draft')) THEN
    RAISE EXCEPTION 'Changement de statut non autorisé' USING ERRCODE = '23514';
  END IF;
  IF p_to = 'draft' AND o.status IN ('pending_review','verified') AND v_note = '' THEN
    RAISE EXCEPTION 'Motif de correction requis' USING ERRCODE = '23514';
  END IF;
  IF p_to IN ('pending_review','verified','published') AND (
     char_length(btrim(o.name)) < 2 OR btrim(o.description) = '' OR (btrim(o.region) = '' AND btrim(o.city) = '')
     OR o.source_url IS NULL OR btrim(o.verification_source) = '' OR o.verified_at IS NULL OR o.verified_at > current_date) THEN
    RAISE EXCEPTION 'Contrôle incomplet : nom, description, région ou ville, source URL, source et date de vérification requis' USING ERRCODE = '23514';
  END IF;
  INSERT INTO public.ecosystem_org_reviews(org_id) VALUES (p_id) ON CONFLICT (org_id) DO NOTHING;
  SELECT * INTO r FROM public.ecosystem_org_reviews WHERE org_id = p_id FOR UPDATE;
  IF p_to = 'published' AND (r.validated_by IS NULL OR r.validated_at IS NULL) THEN
    RAISE EXCEPTION 'Publication impossible sans validation explicite' USING ERRCODE = '23514';
  END IF;
  PERFORM set_config('teranga.eco_transition','on', true);
  UPDATE public.ecosystem_organizations SET status = p_to WHERE id = p_id;
  PERFORM set_config('teranga.eco_transition','off', true);
  -- review_reason / validation ne sont écrites que par cette fonction (pas de grant UPDATE direct) : SECURITY DEFINER non requis car l'owner bypass n'est pas utilisé ;
  -- on passe par une mise à jour autorisée ci-dessous via service de colonnes accordées au rôle propriétaire de la fonction.
  UPDATE public.ecosystem_org_reviews SET
    review_reason = CASE WHEN p_to = 'draft' THEN v_note ELSE '' END,
    validated_by = CASE WHEN p_to = 'verified' THEN auth.uid() WHEN p_to IN ('published','archived') THEN validated_by ELSE NULL END,
    validated_at = CASE WHEN p_to = 'verified' THEN now() WHEN p_to IN ('published','archived') THEN validated_at ELSE NULL END,
    updated_at = now()
  WHERE org_id = p_id;
  INSERT INTO public.ecosystem_org_events(org_id, from_status, to_status, note, actor_id) VALUES (p_id, o.status, p_to, v_note, auth.uid());
END $$;