ALTER TABLE public.growth_tasks ADD COLUMN IF NOT EXISTS media_revision integer NOT NULL DEFAULT 0;
DO $$ DECLARE definition text; BEGIN
 SELECT pg_get_functiondef('public.growth_task_guard()'::regprocedure) INTO definition;
 IF position('NEW.media_revision' in definition)=0 THEN
 definition:=replace(definition,'content_changed := (NEW.title','content_changed := (NEW.media_revision,NEW.title');
 definition:=replace(definition,'(OLD.title,OLD.body','(OLD.media_revision,OLD.title,OLD.body');
 EXECUTE definition;
 END IF;
END $$;
CREATE TABLE IF NOT EXISTS public.growth_media (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 task_id uuid NOT NULL REFERENCES public.growth_tasks(id) ON DELETE RESTRICT,
 storage_path text NOT NULL UNIQUE,
 mime text NOT NULL CHECK (mime IN ('image/png','image/jpeg','image/webp','video/webm','video/mp4')),
 kind text NOT NULL CHECK (kind IN ('image','video')),
 size_bytes bigint NOT NULL CHECK (size_bytes > 0 AND size_bytes <= 52428800),
 width integer CHECK (width > 0 AND width <= 8192),
 height integer CHECK (height > 0 AND height <= 8192),
 duration_seconds numeric CHECK (duration_seconds > 0 AND duration_seconds <= 3600),
 author_id uuid NOT NULL DEFAULT auth.uid(),
 created_at timestamptz NOT NULL DEFAULT now(),
 CHECK ((kind='image' AND mime LIKE 'image/%' AND duration_seconds IS NULL) OR (kind='video' AND mime LIKE 'video/%')),
 CHECK (storage_path = author_id::text || '/' || task_id::text || '/' || id::text || CASE mime WHEN 'image/png' THEN '.png' WHEN 'image/jpeg' THEN '.jpg' WHEN 'image/webp' THEN '.webp' WHEN 'video/webm' THEN '.webm' ELSE '.mp4' END)
);
GRANT SELECT ON public.growth_media TO authenticated;
GRANT ALL ON public.growth_media TO service_role;
ALTER TABLE public.growth_media ENABLE ROW LEVEL SECURITY;
CREATE POLICY growth_media_admin_read ON public.growth_media FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE INDEX IF NOT EXISTS growth_media_task_idx ON public.growth_media(task_id);
CREATE OR REPLACE FUNCTION public.growth_media_upload_allowed(p_path text) RETURNS boolean LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') OR p_path !~ '^[0-9a-f-]{36}/[0-9a-f-]{36}/[0-9a-f-]{36}\.(png|jpg|webp|webm|mp4)$' THEN RETURN false; END IF;
 IF split_part(p_path,'/',1)<>auth.uid()::text THEN RETURN false; END IF;
 RETURN EXISTS (SELECT 1 FROM public.growth_tasks WHERE id::text=split_part(p_path,'/',2) AND author_id=auth.uid() AND task_type='Contenu' AND manual_published_at IS NULL AND status<>'executed');
END $$;
REVOKE ALL ON FUNCTION public.growth_media_upload_allowed(text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.growth_media_upload_allowed(text) TO authenticated;
CREATE POLICY growth_media_object_insert ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id='growth-media' AND public.growth_media_upload_allowed(name));
CREATE POLICY growth_media_object_read ON storage.objects FOR SELECT TO authenticated USING (bucket_id='growth-media' AND public.has_role(auth.uid(),'admin') AND EXISTS (SELECT 1 FROM public.growth_media m WHERE m.storage_path=name));
CREATE POLICY growth_media_object_cleanup ON storage.objects FOR DELETE TO authenticated USING (bucket_id='growth-media' AND public.has_role(auth.uid(),'admin') AND split_part(name,'/',1)=auth.uid()::text AND NOT EXISTS (SELECT 1 FROM public.growth_media m WHERE m.storage_path=name));
CREATE OR REPLACE FUNCTION public.growth_media_guard() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE t public.growth_tasks; m public.growth_media; o jsonb;
BEGIN
 m:=CASE WHEN TG_OP='DELETE' THEN OLD ELSE NEW END;
 SELECT * INTO t FROM public.growth_tasks WHERE id=m.task_id FOR UPDATE;
 IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') OR t.author_id IS DISTINCT FROM auth.uid() OR m.author_id IS DISTINCT FROM auth.uid() OR t.task_type<>'Contenu' OR t.manual_published_at IS NOT NULL OR t.status='executed' THEN RAISE EXCEPTION 'Modification média non autorisée'; END IF;
 IF TG_OP='INSERT' THEN
 SELECT metadata INTO o FROM storage.objects WHERE bucket_id='growth-media' AND name=m.storage_path;
 IF o IS NULL OR o->>'mimetype' IS DISTINCT FROM m.mime OR (o->>'size')::bigint IS DISTINCT FROM m.size_bytes THEN RAISE EXCEPTION 'Fichier absent ou métadonnées invalides'; END IF;
 END IF;
 UPDATE public.growth_tasks SET media_revision=media_revision+1 WHERE id=t.id;
 RETURN m;
END $$;
CREATE TRIGGER growth_media_change BEFORE INSERT OR DELETE ON public.growth_media FOR EACH ROW EXECUTE FUNCTION public.growth_media_guard();
CREATE TRIGGER growth_media_audit AFTER INSERT OR DELETE ON public.growth_media FOR EACH ROW EXECUTE FUNCTION public.growth_audit();
CREATE OR REPLACE FUNCTION public.save_growth_media(p_task_id uuid,p_revision integer,p_media jsonb,p_replace_id uuid DEFAULT NULL) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE t public.growth_tasks; old_path text;
BEGIN
 IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Accès administrateur requis'; END IF;
 SELECT * INTO t FROM public.growth_tasks WHERE id=p_task_id FOR UPDATE;
 IF t.id IS NULL OR t.author_id IS DISTINCT FROM auth.uid() OR t.revision<>p_revision OR t.manual_published_at IS NOT NULL OR t.task_type<>'Contenu' OR t.status='executed' THEN RAISE EXCEPTION 'Brouillon absent, non modifiable ou révision obsolète'; END IF;
 IF p_replace_id IS NOT NULL THEN
 SELECT storage_path INTO old_path FROM public.growth_media WHERE id=p_replace_id AND task_id=p_task_id AND author_id=auth.uid();
 IF old_path IS NULL THEN RAISE EXCEPTION 'Média à remplacer introuvable'; END IF;
 DELETE FROM public.growth_media WHERE id=p_replace_id;
 END IF;
 INSERT INTO public.growth_media(id,task_id,storage_path,mime,kind,size_bytes,width,height,duration_seconds,author_id) VALUES ((p_media->>'id')::uuid,p_task_id,p_media->>'path',p_media->>'mime',p_media->>'kind',(p_media->>'size')::bigint,(p_media->>'width')::integer,(p_media->>'height')::integer,(p_media->>'duration')::numeric,auth.uid());
 RETURN old_path;
END $$;
CREATE OR REPLACE FUNCTION public.delete_growth_media(p_id uuid,p_revision integer) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE m public.growth_media; t public.growth_tasks;
BEGIN
 IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Accès administrateur requis'; END IF;
 SELECT * INTO m FROM public.growth_media WHERE id=p_id;
 SELECT * INTO t FROM public.growth_tasks WHERE id=m.task_id FOR UPDATE;
 IF m.id IS NULL OR t.author_id IS DISTINCT FROM auth.uid() OR t.revision<>p_revision THEN RAISE EXCEPTION 'Média absent, non autorisé ou révision obsolète'; END IF;
 DELETE FROM public.growth_media WHERE id=p_id;
 RETURN m.storage_path;
END $$;
REVOKE ALL ON FUNCTION public.save_growth_media(uuid,integer,jsonb,uuid),public.delete_growth_media(uuid,integer) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.save_growth_media(uuid,integer,jsonb,uuid),public.delete_growth_media(uuid,integer) TO authenticated;