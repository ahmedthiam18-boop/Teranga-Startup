-- La fonction écrit validation et journal sans grant direct aux utilisateurs : SECURITY DEFINER avec contrôle has_role explicite.
CREATE OR REPLACE FUNCTION public.ecosystem_transition(p_id uuid, p_to text, p_note text DEFAULT '')
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE o public.ecosystem_organizations; r public.ecosystem_org_reviews; v_note text := btrim(coalesce(p_note,''));
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN
    RAISE EXCEPTION 'Accès réservé aux administrateurs' USING ERRCODE = '42501';
  END IF;
  IF char_length(v_note) > 1000 THEN RAISE EXCEPTION 'Note trop longue' USING ERRCODE = '23514'; END IF;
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
  UPDATE public.ecosystem_org_reviews SET
    review_reason = CASE WHEN p_to = 'draft' THEN v_note ELSE '' END,
    validated_by = CASE WHEN p_to = 'verified' THEN auth.uid() WHEN p_to IN ('published','archived') THEN validated_by ELSE NULL END,
    validated_at = CASE WHEN p_to = 'verified' THEN now() WHEN p_to IN ('published','archived') THEN validated_at ELSE NULL END,
    updated_at = now()
  WHERE org_id = p_id;
  INSERT INTO public.ecosystem_org_events(org_id, from_status, to_status, note, actor_id) VALUES (p_id, o.status, p_to, v_note, auth.uid());
END $$;
REVOKE ALL ON FUNCTION public.ecosystem_transition(uuid,text,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ecosystem_transition(uuid,text,text) TO authenticated;