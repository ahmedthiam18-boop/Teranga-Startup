CREATE TABLE public.growth_settings (id text PRIMARY KEY DEFAULT 'brand' CHECK (id='brand'), brand_name text NOT NULL DEFAULT 'TERANGA STARTUP', tone text NOT NULL DEFAULT 'Professionnel, humain et accessible', audiences text NOT NULL DEFAULT 'Porteurs d’idée, entrepreneurs, startups, investisseurs, structures d’accompagnement', objectives text NOT NULL DEFAULT 'Informer. Former. Orienter. Connecter.', networks text[] NOT NULL DEFAULT ARRAY['LinkedIn','Facebook','Instagram'], budget_fcfa integer NOT NULL DEFAULT 0 CHECK (budget_fcfa=0), validation_mode text NOT NULL DEFAULT 'ALL' CHECK(validation_mode='ALL'), ai_pause_reason text, updated_by uuid, updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT, INSERT, UPDATE ON public.growth_settings TO authenticated; GRANT ALL ON public.growth_settings TO service_role;
ALTER TABLE public.growth_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY growth_admin_settings ON public.growth_settings FOR ALL TO authenticated USING(public.has_role(auth.uid(),'admin')) WITH CHECK(public.has_role(auth.uid(),'admin'));
CREATE TABLE public.growth_tasks (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), title text NOT NULL, task_type text NOT NULL, objective text NOT NULL DEFAULT '', audience text NOT NULL DEFAULT '', channel text NOT NULL DEFAULT 'LinkedIn', tone text NOT NULL DEFAULT '', body text NOT NULL DEFAULT '', status text NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','pending','approved','rejected','executed')), revision integer NOT NULL DEFAULT 1, author_id uuid NOT NULL DEFAULT auth.uid(), created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), approved_by uuid, approved_at timestamptz, executed_at timestamptz);
GRANT SELECT, INSERT, UPDATE ON public.growth_tasks TO authenticated; GRANT ALL ON public.growth_tasks TO service_role;
ALTER TABLE public.growth_tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY growth_admin_tasks ON public.growth_tasks FOR ALL TO authenticated USING(public.has_role(auth.uid(),'admin')) WITH CHECK(public.has_role(auth.uid(),'admin'));
CREATE TABLE public.growth_content (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), task_id uuid NOT NULL UNIQUE REFERENCES public.growth_tasks(id), visual_brief text NOT NULL DEFAULT '', cta text NOT NULL DEFAULT '', hashtags text NOT NULL DEFAULT '', updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT, INSERT, UPDATE ON public.growth_content TO authenticated; GRANT ALL ON public.growth_content TO service_role;
ALTER TABLE public.growth_content ENABLE ROW LEVEL SECURITY;
CREATE POLICY growth_admin_content ON public.growth_content FOR ALL TO authenticated USING(public.has_role(auth.uid(),'admin')) WITH CHECK(public.has_role(auth.uid(),'admin'));
CREATE TABLE public.growth_calendar_items (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), task_id uuid NOT NULL UNIQUE REFERENCES public.growth_tasks(id), planned_at timestamptz NOT NULL, status text NOT NULL DEFAULT 'draft' CHECK(status='draft'), author_id uuid NOT NULL DEFAULT auth.uid(), created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT, INSERT, UPDATE, DELETE ON public.growth_calendar_items TO authenticated; GRANT ALL ON public.growth_calendar_items TO service_role;
ALTER TABLE public.growth_calendar_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY growth_admin_calendar ON public.growth_calendar_items FOR ALL TO authenticated USING(public.has_role(auth.uid(),'admin')) WITH CHECK(public.has_role(auth.uid(),'admin'));
CREATE TABLE public.growth_campaigns (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), task_id uuid NOT NULL UNIQUE REFERENCES public.growth_tasks(id), campaign_type text NOT NULL DEFAULT 'organique', budget_fcfa integer NOT NULL DEFAULT 0 CHECK(budget_fcfa=0), created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT, INSERT ON public.growth_campaigns TO authenticated; GRANT ALL ON public.growth_campaigns TO service_role;
ALTER TABLE public.growth_campaigns ENABLE ROW LEVEL SECURITY;
CREATE POLICY growth_admin_campaigns ON public.growth_campaigns FOR ALL TO authenticated USING(public.has_role(auth.uid(),'admin')) WITH CHECK(public.has_role(auth.uid(),'admin'));
CREATE TABLE public.growth_approvals (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), task_id uuid NOT NULL REFERENCES public.growth_tasks(id), revision integer NOT NULL, decision text NOT NULL CHECK(decision IN ('approved','rejected','correction')), comment text NOT NULL DEFAULT '', actor_id uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.growth_approvals TO authenticated; GRANT ALL ON public.growth_approvals TO service_role;
ALTER TABLE public.growth_approvals ENABLE ROW LEVEL SECURITY;
CREATE POLICY growth_admin_approvals ON public.growth_approvals FOR SELECT TO authenticated USING(public.has_role(auth.uid(),'admin'));
CREATE TABLE public.growth_audit_logs (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), entity_type text NOT NULL, entity_id text NOT NULL, action text NOT NULL, actor_id uuid, before_data jsonb, after_data jsonb, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.growth_audit_logs TO authenticated; GRANT ALL ON public.growth_audit_logs TO service_role;
ALTER TABLE public.growth_audit_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY growth_admin_audit ON public.growth_audit_logs FOR SELECT TO authenticated USING(public.has_role(auth.uid(),'admin'));
CREATE TABLE public.growth_integrations (id text PRIMARY KEY CHECK(id IN ('LinkedIn','Facebook','Instagram')), status text NOT NULL DEFAULT 'disconnected' CHECK(status='disconnected'), updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.growth_integrations TO authenticated; GRANT ALL ON public.growth_integrations TO service_role;
ALTER TABLE public.growth_integrations ENABLE ROW LEVEL SECURITY;
CREATE POLICY growth_admin_integrations ON public.growth_integrations FOR SELECT TO authenticated USING(public.has_role(auth.uid(),'admin'));
CREATE TABLE public.growth_metrics (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, value numeric NOT NULL CHECK(value>=0), classification text NOT NULL CHECK(classification IN ('real','estimate','goal')), source text NOT NULL, channel text NOT NULL DEFAULT 'Plateforme', measured_at date NOT NULL DEFAULT current_date, author_id uuid NOT NULL DEFAULT auth.uid(), created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT, INSERT ON public.growth_metrics TO authenticated; GRANT ALL ON public.growth_metrics TO service_role;
ALTER TABLE public.growth_metrics ENABLE ROW LEVEL SECURITY;
CREATE POLICY growth_admin_metrics ON public.growth_metrics FOR ALL TO authenticated USING(public.has_role(auth.uid(),'admin')) WITH CHECK(public.has_role(auth.uid(),'admin'));
CREATE INDEX growth_tasks_status_idx ON public.growth_tasks(status,created_at DESC);
CREATE INDEX growth_audit_created_idx ON public.growth_audit_logs(created_at DESC);
CREATE FUNCTION public.growth_task_guard() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
IF TG_OP='INSERT' THEN
 IF NEW.status <> 'draft' OR NEW.approved_by IS NOT NULL OR NEW.approved_at IS NOT NULL OR NEW.executed_at IS NOT NULL THEN RAISE EXCEPTION 'Toute création est un brouillon'; END IF;
 NEW.author_id:=auth.uid(); NEW.revision:=1;
ELSE
 NEW.author_id:=OLD.author_id; NEW.created_at:=OLD.created_at;
 IF NEW.status='executed' OR NEW.executed_at IS NOT NULL THEN RAISE EXCEPTION 'Exécution externe indisponible : aucun connecteur actif'; END IF;
 IF (NEW.title,NEW.body,NEW.objective,NEW.audience,NEW.channel,NEW.tone,NEW.task_type) IS DISTINCT FROM (OLD.title,OLD.body,OLD.objective,OLD.audience,OLD.channel,OLD.tone,OLD.task_type) THEN
 NEW.status:='draft'; NEW.revision:=OLD.revision+1; NEW.approved_by:=NULL; NEW.approved_at:=NULL;
 ELSE
 NEW.revision:=OLD.revision;
 IF NEW.status IS DISTINCT FROM OLD.status THEN
 IF NEW.status='pending' AND OLD.status IN ('draft','rejected') THEN NULL;
 ELSIF NEW.status='draft' AND OLD.status IN ('pending','rejected','approved') THEN NULL;
 ELSIF NEW.status IN ('approved','rejected') AND OLD.status='pending' AND current_setting('growth.decision',true)='yes' THEN NULL;
 ELSE RAISE EXCEPTION 'Transition interdite : validation explicite requise'; END IF;
 END IF;
 IF NEW.status='approved' THEN NEW.approved_by:=auth.uid(); NEW.approved_at:=now(); ELSE NEW.approved_by:=NULL; NEW.approved_at:=NULL; END IF;
 END IF;
END IF;
NEW.updated_at:=now(); RETURN NEW; END $$;
CREATE TRIGGER growth_task_guard BEFORE INSERT OR UPDATE ON public.growth_tasks FOR EACH ROW EXECUTE FUNCTION public.growth_task_guard();
CREATE FUNCTION public.growth_audit() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
INSERT INTO public.growth_audit_logs(entity_type,entity_id,action,actor_id,before_data,after_data) VALUES(TG_TABLE_NAME,COALESCE(to_jsonb(NEW)->>'id',to_jsonb(OLD)->>'id'),TG_OP,auth.uid(),CASE WHEN TG_OP<>'INSERT' THEN to_jsonb(OLD) END,CASE WHEN TG_OP<>'DELETE' THEN to_jsonb(NEW) END); RETURN COALESCE(NEW,OLD); END $$;
CREATE TRIGGER growth_tasks_audit AFTER INSERT OR UPDATE ON public.growth_tasks FOR EACH ROW EXECUTE FUNCTION public.growth_audit();
CREATE TRIGGER growth_settings_audit AFTER INSERT OR UPDATE ON public.growth_settings FOR EACH ROW EXECUTE FUNCTION public.growth_audit();
CREATE TRIGGER growth_calendar_audit AFTER INSERT OR UPDATE OR DELETE ON public.growth_calendar_items FOR EACH ROW EXECUTE FUNCTION public.growth_audit();
CREATE TRIGGER growth_metrics_audit AFTER INSERT ON public.growth_metrics FOR EACH ROW EXECUTE FUNCTION public.growth_audit();
CREATE TRIGGER growth_content_audit AFTER INSERT OR UPDATE ON public.growth_content FOR EACH ROW EXECUTE FUNCTION public.growth_audit();
CREATE TRIGGER growth_campaigns_audit AFTER INSERT ON public.growth_campaigns FOR EACH ROW EXECUTE FUNCTION public.growth_audit();
CREATE FUNCTION public.growth_decide(p_task_id uuid,p_decision text,p_comment text DEFAULT '') RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE t public.growth_tasks; BEGIN
IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Accès administrateur requis'; END IF;
IF p_decision NOT IN ('approved','rejected','correction') OR length(p_comment)>4000 THEN RAISE EXCEPTION 'Décision invalide'; END IF;
SELECT * INTO t FROM public.growth_tasks WHERE id=p_task_id FOR UPDATE;
IF t.id IS NULL OR t.status<>'pending' THEN RAISE EXCEPTION 'La proposition doit être en attente'; END IF;
IF p_decision IN ('rejected','correction') AND length(trim(p_comment))=0 THEN RAISE EXCEPTION 'Motif requis'; END IF;
PERFORM set_config('growth.decision','yes',true);
UPDATE public.growth_tasks SET status=CASE WHEN p_decision='correction' THEN 'draft' ELSE p_decision END WHERE id=p_task_id;
INSERT INTO public.growth_approvals(task_id,revision,decision,comment,actor_id) VALUES(t.id,t.revision,p_decision,p_comment,auth.uid());
INSERT INTO public.growth_audit_logs(entity_type,entity_id,action,actor_id,after_data) VALUES('growth_approvals',t.id::text,p_decision,auth.uid(),jsonb_build_object('revision',t.revision,'comment',p_comment));
END $$;
REVOKE ALL ON FUNCTION public.growth_decide(uuid,text,text) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.growth_decide(uuid,text,text) TO authenticated;
CREATE FUNCTION public.growth_platform_counts() RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Accès administrateur requis'; END IF;
RETURN jsonb_build_object('registrations',(SELECT count(*) FROM public.profiles),'complete_profiles',(SELECT count(*) FROM public.profiles WHERE length(trim(full_name))>=2 AND phone IS NOT NULL AND length(trim(phone))>0)); END $$;
REVOKE ALL ON FUNCTION public.growth_platform_counts() FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.growth_platform_counts() TO authenticated;