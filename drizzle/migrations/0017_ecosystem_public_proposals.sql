CREATE TABLE public.ecosystem_proposals (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 name text NOT NULL, category text NOT NULL, city text NOT NULL, region text NOT NULL,
 website text NOT NULL, description text NOT NULL, source_url text NOT NULL,
 status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
 fingerprint text NOT NULL UNIQUE,
 internal_notes text NOT NULL DEFAULT '', rejection_reason text NOT NULL DEFAULT '',
 organization_id uuid REFERENCES public.ecosystem_organizations(id),
 reviewed_by uuid, reviewed_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.ecosystem_proposals TO authenticated;
GRANT ALL ON public.ecosystem_proposals TO service_role;
REVOKE ALL ON public.ecosystem_proposals FROM anon;
REVOKE INSERT, UPDATE, DELETE ON public.ecosystem_proposals FROM authenticated;
ALTER TABLE public.ecosystem_proposals ENABLE ROW LEVEL SECURITY;
CREATE POLICY proposals_admin_read ON public.ecosystem_proposals FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE INDEX ecosystem_proposals_queue ON public.ecosystem_proposals(status,created_at DESC);

CREATE TABLE public.ecosystem_proposal_events (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), proposal_id uuid NOT NULL REFERENCES public.ecosystem_proposals(id),
 action text NOT NULL, actor_id uuid, note text NOT NULL DEFAULT '', created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.ecosystem_proposal_events TO authenticated;
GRANT ALL ON public.ecosystem_proposal_events TO service_role;
REVOKE ALL ON public.ecosystem_proposal_events FROM anon;
REVOKE INSERT, UPDATE, DELETE ON public.ecosystem_proposal_events FROM authenticated;
ALTER TABLE public.ecosystem_proposal_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY proposal_events_admin_read ON public.ecosystem_proposal_events FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE INDEX ecosystem_proposal_events_parent ON public.ecosystem_proposal_events(proposal_id,created_at);

CREATE FUNCTION public.ecosystem_proposal_url_valid(p_url text) RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path = public AS $$
 SELECT char_length(p_url) BETWEEN 8 AND 300 AND p_url ~ '^https?://[A-Za-z0-9]([A-Za-z0-9.-]*[A-Za-z0-9])?(:[0-9]{1,5})?([/?#][^[:space:]<>]*)?$'
 AND p_url !~ '[<>[:cntrl:]]' AND split_part(split_part(p_url,'://',2),'/',1) !~ '@';
$$;
REVOKE ALL ON FUNCTION public.ecosystem_proposal_url_valid(text) FROM PUBLIC,anon,authenticated;

CREATE FUNCTION public.submit_ecosystem_proposal(p_name text,p_category text,p_city text,p_region text,p_website text,p_description text,p_source_url text) RETURNS void
 LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
 DECLARE v_fingerprint text; v_id uuid;
 BEGIN
 p_name := btrim(p_name); p_city := btrim(p_city); p_region := btrim(p_region);
 p_website := btrim(p_website); p_description := btrim(p_description); p_source_url := btrim(p_source_url);
 IF p_name IS NULL OR char_length(p_name) NOT BETWEEN 2 AND 120
 OR p_category IS NULL OR p_category NOT IN ('incubateur','accelerateur','accompagnement','investisseur','financeur','partenaire','startup')
 OR p_city IS NULL OR char_length(p_city) NOT BETWEEN 2 AND 80 OR p_region IS NULL OR char_length(p_region) NOT BETWEEN 2 AND 80
 OR p_description IS NULL OR char_length(p_description) NOT BETWEEN 20 AND 2000
 OR p_website IS NULL OR NOT public.ecosystem_proposal_url_valid(p_website)
 OR p_source_url IS NULL OR NOT public.ecosystem_proposal_url_valid(p_source_url)
 OR concat(p_name,p_city,p_region,p_description) ~ '[<>[:cntrl:]]' THEN
 RAISE EXCEPTION 'Champs invalides : texte brut et adresses http(s) requis' USING ERRCODE='23514'; END IF;
 v_fingerprint := md5(lower(p_name)||'|'||lower(rtrim(p_website,'/')));
 PERFORM pg_advisory_xact_lock(74192318);
 IF EXISTS (SELECT 1 FROM public.ecosystem_proposals WHERE fingerprint=v_fingerprint) THEN RETURN; END IF;
 IF (SELECT count(*) FROM public.ecosystem_proposals WHERE created_at >= date_trunc('day',now())) >= 200 THEN
 RAISE EXCEPTION 'Collecte temporairement indisponible. Réessayez demain.' USING ERRCODE='54000'; END IF;
 INSERT INTO public.ecosystem_proposals(name,category,city,region,website,description,source_url,fingerprint)
 VALUES(p_name,p_category,p_city,p_region,p_website,p_description,p_source_url,v_fingerprint) RETURNING id INTO v_id;
 INSERT INTO public.ecosystem_proposal_events(proposal_id,action) VALUES(v_id,'submitted');
 END $$;
REVOKE ALL ON FUNCTION public.submit_ecosystem_proposal(text,text,text,text,text,text,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_ecosystem_proposal(text,text,text,text,text,text,text) TO anon,authenticated;

CREATE FUNCTION public.review_ecosystem_proposal(p_id uuid,p_decision text,p_note text DEFAULT '') RETURNS uuid
 LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
 DECLARE p public.ecosystem_proposals; v_org uuid; v_note text:=btrim(coalesce(p_note,''));
 BEGIN
 IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Accès réservé aux administrateurs' USING ERRCODE='42501'; END IF;
 IF p_decision IS NULL OR p_decision NOT IN ('approved','rejected') OR char_length(v_note)>1000 OR v_note ~ '[<>]' THEN RAISE EXCEPTION 'Décision ou motif invalide' USING ERRCODE='23514'; END IF;
 IF p_decision='rejected' AND char_length(v_note)<3 THEN RAISE EXCEPTION 'Motif de rejet requis' USING ERRCODE='23514'; END IF;
 SELECT * INTO p FROM public.ecosystem_proposals WHERE id=p_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Proposition introuvable'; END IF;
 IF p.status<>'pending' THEN RAISE EXCEPTION 'Proposition déjà traitée' USING ERRCODE='23514'; END IF;
 IF p_decision='approved' THEN
 PERFORM pg_advisory_xact_lock(74192319);
 IF EXISTS (SELECT 1 FROM public.ecosystem_organizations o WHERE lower(btrim(o.name))=lower(p.name) OR lower(rtrim(o.website,'/'))=lower(rtrim(p.website,'/'))) THEN
 RAISE EXCEPTION 'Une fiche existe déjà : examinez le doublon avant de rejeter la proposition' USING ERRCODE='23514'; END IF;
 INSERT INTO public.ecosystem_organizations(slug,name,category,city,region,website,description,source_url,verification_source,verified_at,status,created_by)
 VALUES('proposition-'||p.id::text,p.name,p.category,p.city,p.region,p.website,p.description,p.source_url,'Proposition publique — informations à confirmer par l’administrateur',NULL,'draft',auth.uid()) RETURNING id INTO v_org;
 INSERT INTO public.ecosystem_org_reviews(org_id) VALUES(v_org);
 INSERT INTO public.ecosystem_org_events(org_id,from_status,to_status,note,actor_id) VALUES(v_org,NULL,'draft','Création depuis une proposition approuvée ; vérification requise',auth.uid());
 END IF;
 UPDATE public.ecosystem_proposals SET status=p_decision, organization_id=v_org, rejection_reason=CASE WHEN p_decision='rejected' THEN v_note ELSE '' END, reviewed_by=auth.uid(),reviewed_at=now(),updated_at=now() WHERE id=p_id;
 INSERT INTO public.ecosystem_proposal_events(proposal_id,action,actor_id,note) VALUES(p_id,p_decision,auth.uid(),v_note);
 RETURN v_org;
 END $$;
REVOKE ALL ON FUNCTION public.review_ecosystem_proposal(uuid,text,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.review_ecosystem_proposal(uuid,text,text) TO authenticated;

CREATE FUNCTION public.save_ecosystem_proposal_notes(p_id uuid,p_notes text) RETURNS void
 LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
 DECLARE v_old text;
 BEGIN
 IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Accès réservé aux administrateurs' USING ERRCODE='42501'; END IF;
 IF p_notes IS NULL OR char_length(p_notes)>4000 OR p_notes ~ '[<>]' THEN RAISE EXCEPTION 'Notes invalides' USING ERRCODE='23514'; END IF;
 SELECT internal_notes INTO v_old FROM public.ecosystem_proposals WHERE id=p_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Proposition introuvable'; END IF;
 IF v_old IS NOT DISTINCT FROM p_notes THEN RETURN; END IF;
 UPDATE public.ecosystem_proposals SET internal_notes=p_notes,updated_at=now() WHERE id=p_id;
 INSERT INTO public.ecosystem_proposal_events(proposal_id,action,actor_id,note) VALUES(p_id,'notes_updated',auth.uid(),'Anciennes notes : '||v_old||E'\nNouvelles notes : '||p_notes);
 END $$;
REVOKE ALL ON FUNCTION public.save_ecosystem_proposal_notes(uuid,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.save_ecosystem_proposal_notes(uuid,text) TO authenticated;
COMMENT ON TABLE public.ecosystem_proposals IS 'Private moderation queue. Public intake only through submit_ecosystem_proposal. Approval only creates an unverified draft; existing publication workflow remains authoritative.';