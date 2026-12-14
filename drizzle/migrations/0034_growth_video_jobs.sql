CREATE TABLE public.growth_video_jobs (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 task_id uuid NOT NULL REFERENCES public.growth_tasks(id) ON DELETE RESTRICT,
 provider_job_id text NOT NULL UNIQUE CHECK (char_length(provider_job_id) BETWEEN 1 AND 300),
 model text NOT NULL CHECK (char_length(model) BETWEEN 1 AND 200),
 prompt text NOT NULL CHECK (char_length(prompt) BETWEEN 1 AND 4000),
 duration_seconds integer NOT NULL CHECK (duration_seconds BETWEEN 1 AND 60),
 status text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','in_progress','saving','saved','failed')),
 error text NOT NULL DEFAULT '' CHECK (char_length(error) <= 1000),
 media_id uuid,
 author_id uuid NOT NULL DEFAULT auth.uid(),
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX growth_video_jobs_task_idx ON public.growth_video_jobs(task_id, created_at DESC);
GRANT SELECT, INSERT, UPDATE ON public.growth_video_jobs TO authenticated;
GRANT ALL ON public.growth_video_jobs TO service_role;
ALTER TABLE public.growth_video_jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY growth_video_jobs_admin_read ON public.growth_video_jobs FOR SELECT TO authenticated
 USING ((select public.has_role((select auth.uid()),'admin')));
CREATE POLICY growth_video_jobs_admin_insert ON public.growth_video_jobs FOR INSERT TO authenticated
 WITH CHECK ((select public.has_role((select auth.uid()),'admin')) AND author_id = (select auth.uid())
  AND status IN ('queued','in_progress') AND media_id IS NULL
  AND EXISTS (SELECT 1 FROM public.growth_tasks t WHERE t.id = task_id AND t.author_id = (select auth.uid()) AND t.task_type = 'Contenu' AND t.manual_published_at IS NULL AND t.status <> 'executed'));
CREATE POLICY growth_video_jobs_admin_update ON public.growth_video_jobs FOR UPDATE TO authenticated
 USING ((select public.has_role((select auth.uid()),'admin')) AND author_id = (select auth.uid()))
 WITH CHECK ((select public.has_role((select auth.uid()),'admin')) AND author_id = (select auth.uid()));
CREATE OR REPLACE FUNCTION public.growth_video_jobs_guard() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 IF NEW.task_id IS DISTINCT FROM OLD.task_id OR NEW.provider_job_id IS DISTINCT FROM OLD.provider_job_id
  OR NEW.author_id IS DISTINCT FROM OLD.author_id OR NEW.prompt IS DISTINCT FROM OLD.prompt
  OR NEW.model IS DISTINCT FROM OLD.model OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
  RAISE EXCEPTION 'Champs de la demande vidéo non modifiables';
 END IF;
 IF OLD.status IN ('saved','failed') THEN RAISE EXCEPTION 'Demande vidéo déjà terminée'; END IF;
 NEW.updated_at := now();
 RETURN NEW;
END $$;
CREATE TRIGGER growth_video_jobs_guard BEFORE UPDATE ON public.growth_video_jobs FOR EACH ROW EXECUTE FUNCTION public.growth_video_jobs_guard();
CREATE TRIGGER growth_video_jobs_audit AFTER INSERT OR UPDATE ON public.growth_video_jobs FOR EACH ROW EXECUTE FUNCTION public.growth_audit();