CREATE OR REPLACE FUNCTION public.save_growth_proposal(p_id uuid, p_form jsonb, p_revision integer DEFAULT NULL) RETURNS uuid LANGUAGE plpgsql SECURITY INVOKER SET search_path=public AS $$
DECLARE t public.growth_tasks; result_id uuid;
BEGIN
 IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Accès administrateur requis'; END IF;
 IF p_id IS NOT NULL THEN
  SELECT * INTO t FROM public.growth_tasks WHERE id=p_id FOR UPDATE;
  IF t.id IS NULL THEN RAISE EXCEPTION 'Proposition introuvable'; END IF;
  IF p_revision IS NULL OR t.revision<>p_revision THEN RAISE EXCEPTION 'Révision obsolète : rechargez la proposition'; END IF;
  IF t.status='executed' THEN RAISE EXCEPTION 'Une proposition exécutée ne peut être modifiée'; END IF;
 END IF;
 IF coalesce(length(trim(p_form->>'title')),0) NOT BETWEEN 3 AND 200 OR coalesce(length(trim(p_form->>'objective')),0) NOT BETWEEN 3 AND 2000 OR coalesce(length(trim(p_form->>'audience')),0) NOT BETWEEN 2 AND 500 OR coalesce(length(trim(p_form->>'tone')),0) NOT BETWEEN 2 AND 500 OR coalesce(p_form->>'channel','') NOT IN ('LinkedIn','Facebook','Instagram') OR coalesce(p_form->>'task_type','') NOT IN ('Contenu','Stratégie','Campagne','Communauté','Partenariat','FAQ') OR length(coalesce(p_form->>'body',''))>30000 THEN RAISE EXCEPTION 'Proposition invalide'; END IF;
 IF p_id IS NULL THEN
  INSERT INTO public.growth_tasks(title,task_type,objective,audience,channel,tone,body) VALUES(p_form->>'title',p_form->>'task_type',p_form->>'objective',p_form->>'audience',p_form->>'channel',p_form->>'tone',coalesce(p_form->>'body','')) RETURNING id INTO result_id;
 ELSE
  UPDATE public.growth_tasks SET title=p_form->>'title',task_type=p_form->>'task_type',objective=p_form->>'objective',audience=p_form->>'audience',channel=p_form->>'channel',tone=p_form->>'tone',body=coalesce(p_form->>'body','') WHERE id=p_id RETURNING id INTO result_id;
 END IF;
 IF p_form->>'task_type'='Contenu' THEN INSERT INTO public.growth_content(task_id) VALUES(result_id) ON CONFLICT(task_id) DO NOTHING; END IF;
 IF p_form->>'task_type'='Campagne' THEN INSERT INTO public.growth_campaigns(task_id) VALUES(result_id) ON CONFLICT(task_id) DO NOTHING; END IF;
 RETURN result_id;
END $$;
REVOKE ALL ON FUNCTION public.save_growth_proposal(uuid,jsonb,integer) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.save_growth_proposal(uuid,jsonb,integer) TO authenticated;
CREATE OR REPLACE FUNCTION public.review_growth_revision(p_task_id uuid,p_revision integer,p_decision text,p_comment text DEFAULT '') RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path=public AS $$
DECLARE t public.growth_tasks;
BEGIN
 IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Accès administrateur requis'; END IF;
 SELECT * INTO t FROM public.growth_tasks WHERE id=p_task_id FOR UPDATE;
 IF t.id IS NULL OR t.revision<>p_revision THEN RAISE EXCEPTION 'Révision obsolète : rechargez avant validation'; END IF;
 PERFORM public.growth_decide(p_task_id,p_decision,p_comment);
END $$;
REVOKE ALL ON FUNCTION public.review_growth_revision(uuid,integer,text,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.review_growth_revision(uuid,integer,text,text) TO authenticated;
CREATE OR REPLACE FUNCTION public.growth_submission_guard() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN
 IF NEW.status='pending' AND length(trim(NEW.body))=0 THEN RAISE EXCEPTION 'Contenu requis avant soumission'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER growth_submission_guard BEFORE INSERT OR UPDATE ON public.growth_tasks FOR EACH ROW EXECUTE FUNCTION public.growth_submission_guard();
CREATE OR REPLACE FUNCTION public.growth_calendar_guard() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN
 IF NEW.planned_at<=now() THEN RAISE EXCEPTION 'La date de préparation doit être future'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.growth_tasks WHERE id=NEW.task_id AND status<>'executed') THEN RAISE EXCEPTION 'Proposition indisponible'; END IF;
 IF TG_OP='INSERT' THEN NEW.author_id:=auth.uid(); ELSE NEW.author_id:=OLD.author_id; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER growth_calendar_guard BEFORE INSERT OR UPDATE ON public.growth_calendar_items FOR EACH ROW EXECUTE FUNCTION public.growth_calendar_guard();