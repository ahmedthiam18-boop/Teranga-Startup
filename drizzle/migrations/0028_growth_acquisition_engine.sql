ALTER TABLE public.growth_settings
  ADD COLUMN IF NOT EXISTS acquisition_value_prop text NOT NULL DEFAULT 'TERANGA STARTUP aide les entrepreneurs au Sénégal à trouver des opportunités, des financements, des formations, des ressources et des connexions utiles.',
  ADD COLUMN IF NOT EXISTS cta_label text NOT NULL DEFAULT 'Inscription gratuite sur TERANGA STARTUP',
  ADD COLUMN IF NOT EXISTS cta_base_url text CHECK (cta_base_url IS NULL OR cta_base_url ~ '^https://[^[:space:]]+$'),
  ADD COLUMN IF NOT EXISTS weekly_target integer NOT NULL DEFAULT 6 CHECK (weekly_target BETWEEN 1 AND 21);

ALTER TABLE public.growth_tasks
  ADD COLUMN IF NOT EXISTS format text NOT NULL DEFAULT 'Post' CHECK (format IN ('Post','Carrousel','Reel','Story')),
  ADD COLUMN IF NOT EXISTS pillar text NOT NULL DEFAULT '' CHECK (pillar IN ('','opportunites','conseils','portraits','fonctionnalites','communaute','territoires')),
  ADD COLUMN IF NOT EXISTS hook text NOT NULL DEFAULT '' CHECK (length(hook) <= 500),
  ADD COLUMN IF NOT EXISTS hashtags text NOT NULL DEFAULT '' CHECK (length(hashtags) <= 1000),
  ADD COLUMN IF NOT EXISTS visual_brief text NOT NULL DEFAULT '' CHECK (length(visual_brief) <= 4000),
  ADD COLUMN IF NOT EXISTS cta_url text NOT NULL DEFAULT '' CHECK (cta_url = '' OR cta_url ~ '^https?://[^[:space:]]+$'),
  ADD COLUMN IF NOT EXISTS manual_published_at timestamptz,
  ADD COLUMN IF NOT EXISTS manual_published_by uuid,
  ADD COLUMN IF NOT EXISTS manual_publication_note text CHECK (manual_publication_note IS NULL OR length(manual_publication_note) <= 1000);

ALTER TABLE public.growth_metrics
  ADD COLUMN IF NOT EXISTS task_id uuid REFERENCES public.growth_tasks(id),
  ADD COLUMN IF NOT EXISTS metric_kind text NOT NULL DEFAULT 'other' CHECK (metric_kind IN ('reach','interactions','clicks','registrations','other')),
  ADD COLUMN IF NOT EXISTS data_origin text NOT NULL DEFAULT 'manual' CHECK (data_origin = 'manual');
COMMENT ON COLUMN public.growth_metrics.data_origin IS 'Only manual entry exists; connected metrics require a verified official connector.';

CREATE OR REPLACE FUNCTION public.growth_task_guard() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE content_changed boolean; publish_changed boolean;
BEGIN
IF TG_OP='INSERT' THEN
 IF NEW.status <> 'draft' OR NEW.approved_by IS NOT NULL OR NEW.approved_at IS NOT NULL OR NEW.executed_at IS NOT NULL OR NEW.manual_published_at IS NOT NULL OR NEW.manual_published_by IS NOT NULL THEN RAISE EXCEPTION 'Toute création est un brouillon'; END IF;
 NEW.author_id:=auth.uid(); NEW.revision:=1; NEW.manual_publication_note:=NULL;
ELSE
 NEW.author_id:=OLD.author_id; NEW.created_at:=OLD.created_at;
 IF NEW.status='executed' OR NEW.executed_at IS NOT NULL THEN RAISE EXCEPTION 'Exécution externe indisponible : aucun connecteur actif'; END IF;
 content_changed := (NEW.title,NEW.body,NEW.objective,NEW.audience,NEW.channel,NEW.tone,NEW.task_type,NEW.format,NEW.pillar,NEW.hook,NEW.hashtags,NEW.visual_brief,NEW.cta_url) IS DISTINCT FROM (OLD.title,OLD.body,OLD.objective,OLD.audience,OLD.channel,OLD.tone,OLD.task_type,OLD.format,OLD.pillar,OLD.hook,OLD.hashtags,OLD.visual_brief,OLD.cta_url);
 publish_changed := (NEW.manual_published_at,NEW.manual_published_by,NEW.manual_publication_note) IS DISTINCT FROM (OLD.manual_published_at,OLD.manual_published_by,OLD.manual_publication_note);
 IF OLD.manual_published_at IS NOT NULL AND (content_changed OR publish_changed OR NEW.status IS DISTINCT FROM OLD.status) THEN RAISE EXCEPTION 'Contenu déjà publié manuellement : dupliquez-le pour créer une nouvelle version'; END IF;
 IF publish_changed THEN
  IF current_setting('growth.publish',true) IS DISTINCT FROM 'yes' OR OLD.status<>'approved' OR content_changed OR NEW.status<>'approved' OR NEW.manual_published_at IS NULL THEN RAISE EXCEPTION 'Confirmation de publication manuelle requise sur un contenu approuvé'; END IF;
  NEW.manual_published_by:=auth.uid(); NEW.manual_published_at:=now(); NEW.revision:=OLD.revision; NEW.approved_by:=OLD.approved_by; NEW.approved_at:=OLD.approved_at;
 ELSIF content_changed THEN
 NEW.status:='draft'; NEW.revision:=OLD.revision+1; NEW.approved_by:=NULL; NEW.approved_at:=NULL;
 ELSE
 NEW.revision:=OLD.revision;
 IF NEW.status IS DISTINCT FROM OLD.status THEN
 IF NEW.status='pending' AND OLD.status IN ('draft','rejected') THEN NULL;
 ELSIF NEW.status='draft' AND OLD.status IN ('pending','rejected','approved') THEN NULL;
 ELSIF NEW.status IN ('approved','rejected') AND OLD.status='pending' AND current_setting('growth.decision',true)='yes' THEN NULL;
 ELSE RAISE EXCEPTION 'Transition interdite : validation explicite requise'; END IF;
 END IF;
 IF NEW.status='approved' THEN
  IF OLD.status='approved' THEN NEW.approved_by:=OLD.approved_by; NEW.approved_at:=OLD.approved_at; ELSE NEW.approved_by:=auth.uid(); NEW.approved_at:=now(); END IF;
 ELSE NEW.approved_by:=NULL; NEW.approved_at:=NULL; END IF;
 END IF;
END IF;
NEW.updated_at:=now(); RETURN NEW; END $$;

CREATE OR REPLACE FUNCTION public.save_growth_proposal(p_id uuid, p_form jsonb, p_revision integer DEFAULT NULL) RETURNS uuid LANGUAGE plpgsql SECURITY INVOKER SET search_path=public AS $$
DECLARE t public.growth_tasks; result_id uuid;
BEGIN
 IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Accès administrateur requis'; END IF;
 IF p_id IS NOT NULL THEN
  SELECT * INTO t FROM public.growth_tasks WHERE id=p_id FOR UPDATE;
  IF t.id IS NULL THEN RAISE EXCEPTION 'Proposition introuvable'; END IF;
  IF p_revision IS NULL OR t.revision<>p_revision THEN RAISE EXCEPTION 'Révision obsolète : rechargez la proposition'; END IF;
  IF t.status='executed' THEN RAISE EXCEPTION 'Une proposition exécutée ne peut être modifiée'; END IF;
  IF t.manual_published_at IS NOT NULL THEN RAISE EXCEPTION 'Contenu déjà publié manuellement : dupliquez-le'; END IF;
 END IF;
 IF coalesce(length(trim(p_form->>'title')),0) NOT BETWEEN 3 AND 200 OR coalesce(length(trim(p_form->>'objective')),0) NOT BETWEEN 3 AND 2000 OR coalesce(length(trim(p_form->>'audience')),0) NOT BETWEEN 2 AND 500 OR coalesce(length(trim(p_form->>'tone')),0) NOT BETWEEN 2 AND 500 OR coalesce(p_form->>'channel','') NOT IN ('LinkedIn','Facebook','Instagram') OR coalesce(p_form->>'task_type','') NOT IN ('Contenu','Stratégie','Campagne','Communauté','Partenariat','FAQ') OR length(coalesce(p_form->>'body',''))>30000
  OR coalesce(p_form->>'format','Post') NOT IN ('Post','Carrousel','Reel','Story')
  OR coalesce(p_form->>'pillar','') NOT IN ('','opportunites','conseils','portraits','fonctionnalites','communaute','territoires')
  OR length(coalesce(p_form->>'hook',''))>500 OR length(coalesce(p_form->>'hashtags',''))>1000 OR length(coalesce(p_form->>'visual_brief',''))>4000
  OR NOT (coalesce(p_form->>'cta_url','')='' OR coalesce(p_form->>'cta_url','') ~ '^https?://[^[:space:]]+$') THEN RAISE EXCEPTION 'Proposition invalide'; END IF;
 IF p_id IS NULL THEN
  INSERT INTO public.growth_tasks(title,task_type,objective,audience,channel,tone,body,format,pillar,hook,hashtags,visual_brief,cta_url) VALUES(p_form->>'title',p_form->>'task_type',p_form->>'objective',p_form->>'audience',p_form->>'channel',p_form->>'tone',coalesce(p_form->>'body',''),coalesce(p_form->>'format','Post'),coalesce(p_form->>'pillar',''),coalesce(p_form->>'hook',''),coalesce(p_form->>'hashtags',''),coalesce(p_form->>'visual_brief',''),coalesce(p_form->>'cta_url','')) RETURNING id INTO result_id;
 ELSE
  UPDATE public.growth_tasks SET title=p_form->>'title',task_type=p_form->>'task_type',objective=p_form->>'objective',audience=p_form->>'audience',channel=p_form->>'channel',tone=p_form->>'tone',body=coalesce(p_form->>'body',''),format=coalesce(p_form->>'format','Post'),pillar=coalesce(p_form->>'pillar',''),hook=coalesce(p_form->>'hook',''),hashtags=coalesce(p_form->>'hashtags',''),visual_brief=coalesce(p_form->>'visual_brief',''),cta_url=coalesce(p_form->>'cta_url','') WHERE id=p_id RETURNING id INTO result_id;
 END IF;
 IF p_form->>'task_type'='Contenu' THEN INSERT INTO public.growth_content(task_id) VALUES(result_id) ON CONFLICT(task_id) DO NOTHING; END IF;
 IF p_form->>'task_type'='Campagne' THEN INSERT INTO public.growth_campaigns(task_id) VALUES(result_id) ON CONFLICT(task_id) DO NOTHING; END IF;
 RETURN result_id;
END $$;
REVOKE ALL ON FUNCTION public.save_growth_proposal(uuid,jsonb,integer) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.save_growth_proposal(uuid,jsonb,integer) TO authenticated;

CREATE OR REPLACE FUNCTION public.confirm_growth_manual_publication(p_task_id uuid, p_revision integer, p_note text DEFAULT '') RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path=public AS $$
DECLARE t public.growth_tasks;
BEGIN
 IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Accès administrateur requis'; END IF;
 IF length(coalesce(p_note,''))>1000 THEN RAISE EXCEPTION 'Note trop longue'; END IF;
 SELECT * INTO t FROM public.growth_tasks WHERE id=p_task_id FOR UPDATE;
 IF t.id IS NULL OR t.revision<>p_revision THEN RAISE EXCEPTION 'Révision obsolète : rechargez avant confirmation'; END IF;
 IF t.status<>'approved' THEN RAISE EXCEPTION 'Seul un contenu approuvé peut être déclaré publié'; END IF;
 IF t.manual_published_at IS NOT NULL THEN RAISE EXCEPTION 'Publication manuelle déjà confirmée'; END IF;
 PERFORM set_config('growth.publish','yes',true);
 UPDATE public.growth_tasks SET manual_published_at=now(), manual_published_by=auth.uid(), manual_publication_note=nullif(trim(coalesce(p_note,'')),'') WHERE id=p_task_id;
 PERFORM set_config('growth.publish','',true);
END $$;
REVOKE ALL ON FUNCTION public.confirm_growth_manual_publication(uuid,integer,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.confirm_growth_manual_publication(uuid,integer,text) TO authenticated;

CREATE TRIGGER growth_metrics_audit_update AFTER UPDATE OR DELETE ON public.growth_metrics FOR EACH ROW EXECUTE FUNCTION public.growth_audit();