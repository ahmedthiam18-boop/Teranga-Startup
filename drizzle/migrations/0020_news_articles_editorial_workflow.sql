CREATE TABLE public.news_articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  summary text NOT NULL,
  content text NOT NULL,
  cover_image_url text,
  category text NOT NULL,
  author_name text NOT NULL,
  sources jsonb NOT NULL DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'draft',
  published_at timestamptz,
  scheduled_for timestamptz,
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  published_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT news_articles_slug_format CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' AND char_length(slug) BETWEEN 3 AND 180),
  CONSTRAINT news_articles_title_length CHECK (char_length(btrim(title)) BETWEEN 3 AND 200),
  CONSTRAINT news_articles_summary_length CHECK (char_length(btrim(summary)) BETWEEN 10 AND 500),
  CONSTRAINT news_articles_content_length CHECK (char_length(btrim(content)) BETWEEN 10 AND 50000),
  CONSTRAINT news_articles_category_length CHECK (char_length(btrim(category)) BETWEEN 2 AND 100),
  CONSTRAINT news_articles_author_length CHECK (char_length(btrim(author_name)) BETWEEN 2 AND 160),
  CONSTRAINT news_articles_status CHECK (status IN ('draft','review','scheduled','published','archived')),
  CONSTRAINT news_articles_publication_trace CHECK (status <> 'published' OR (published_at IS NOT NULL AND published_by IS NOT NULL AND jsonb_array_length(sources) > 0))
);

GRANT SELECT ON public.news_articles TO anon, authenticated;
GRANT ALL ON public.news_articles TO service_role;
ALTER TABLE public.news_articles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read published news"
ON public.news_articles FOR SELECT TO anon, authenticated
USING (status = 'published');

CREATE POLICY "Admins can read all news"
ON public.news_articles FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.news_sources_valid(p_sources jsonb)
RETURNS boolean LANGUAGE sql IMMUTABLE AS $$
  SELECT jsonb_typeof(p_sources) = 'array'
    AND jsonb_array_length(p_sources) <= 20
    AND NOT EXISTS (
      SELECT 1 FROM jsonb_array_elements(p_sources) AS item
      WHERE jsonb_typeof(item) <> 'object'
        OR jsonb_typeof(item->'label') <> 'string'
        OR char_length(btrim(item->>'label')) NOT BETWEEN 2 AND 200
        OR jsonb_typeof(item->'url') <> 'string'
        OR item->>'url' !~ '^https?://'
        OR char_length(item->>'url') > 2000
    )
$$;

CREATE OR REPLACE FUNCTION public.save_news_article(p_id uuid, p_form jsonb)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  current_row public.news_articles;
  new_id uuid;
  wanted_status text := p_form->>'status';
  wanted_schedule timestamptz := NULLIF(p_form->>'scheduled_for', '')::timestamptz;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Accès réservé aux administrateurs.';
  END IF;
  IF p_form IS NULL
    OR char_length(btrim(p_form->>'title')) NOT BETWEEN 3 AND 200
    OR char_length(btrim(p_form->>'summary')) NOT BETWEEN 10 AND 500
    OR char_length(btrim(p_form->>'content')) NOT BETWEEN 10 AND 50000
    OR char_length(btrim(p_form->>'category')) NOT BETWEEN 2 AND 100
    OR char_length(btrim(p_form->>'author_name')) NOT BETWEEN 2 AND 160
    OR p_form->>'slug' !~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'
    OR char_length(p_form->>'slug') NOT BETWEEN 3 AND 180
    OR NOT public.news_sources_valid(p_form->'sources')
    OR (NULLIF(p_form->>'cover_image_url', '') IS NOT NULL AND (p_form->>'cover_image_url' !~ '^https?://' OR char_length(p_form->>'cover_image_url') > 2000)) THEN
    RAISE EXCEPTION 'Certains champs de l’article sont invalides.';
  END IF;
  IF wanted_status NOT IN ('draft','review','scheduled','published','archived') THEN
    RAISE EXCEPTION 'Statut éditorial invalide.';
  END IF;
  IF wanted_status = 'scheduled' AND (wanted_schedule IS NULL OR wanted_schedule <= now()) THEN
    RAISE EXCEPTION 'Choisissez une date de programmation future.';
  END IF;
  IF wanted_status = 'published' AND (p_id IS NULL OR jsonb_array_length(p_form->'sources') = 0) THEN
    RAISE EXCEPTION 'Utilisez l’action Publier après avoir renseigné une source.';
  END IF;

  IF p_id IS NULL THEN
    IF wanted_status IN ('published','archived') THEN
      RAISE EXCEPTION 'Un nouvel article doit commencer comme brouillon, révision ou programmé.';
    END IF;
    INSERT INTO public.news_articles (
      slug,title,summary,content,cover_image_url,category,author_name,sources,status,
      scheduled_for,created_by,updated_by
    ) VALUES (
      p_form->>'slug',btrim(p_form->>'title'),btrim(p_form->>'summary'),btrim(p_form->>'content'),
      NULLIF(p_form->>'cover_image_url',''),btrim(p_form->>'category'),btrim(p_form->>'author_name'),
      p_form->'sources',wanted_status,wanted_schedule,auth.uid(),auth.uid()
    ) RETURNING id INTO new_id;
    RETURN new_id;
  END IF;

  SELECT * INTO current_row FROM public.news_articles WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Article introuvable.'; END IF;
  IF current_row.status IN ('published','archived') AND wanted_status <> current_row.status THEN
    RAISE EXCEPTION 'Utilisez l’action éditoriale prévue pour changer ce statut.';
  END IF;
  IF current_row.status NOT IN ('published','archived') AND wanted_status IN ('published','archived') THEN
    RAISE EXCEPTION 'Utilisez l’action éditoriale prévue pour changer ce statut.';
  END IF;
  IF current_row.status = 'published' AND jsonb_array_length(p_form->'sources') = 0 THEN
    RAISE EXCEPTION 'Une source est obligatoire pour un article publié.';
  END IF;

  UPDATE public.news_articles SET
    slug=p_form->>'slug',title=btrim(p_form->>'title'),summary=btrim(p_form->>'summary'),
    content=btrim(p_form->>'content'),cover_image_url=NULLIF(p_form->>'cover_image_url',''),
    category=btrim(p_form->>'category'),author_name=btrim(p_form->>'author_name'),
    sources=p_form->'sources',status=wanted_status,scheduled_for=wanted_schedule,
    updated_by=auth.uid(),updated_at=now()
  WHERE id=p_id RETURNING id INTO new_id;
  RETURN new_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.publish_news_article(p_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE current_row public.news_articles;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Accès réservé aux administrateurs.';
  END IF;
  SELECT * INTO current_row FROM public.news_articles WHERE id=p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Article introuvable.'; END IF;
  IF current_row.status = 'archived' THEN RAISE EXCEPTION 'Un article archivé ne peut pas être republié directement.'; END IF;
  IF char_length(btrim(current_row.title)) < 3 OR char_length(btrim(current_row.summary)) < 10
    OR char_length(btrim(current_row.content)) < 10 OR char_length(btrim(current_row.category)) < 2
    OR char_length(btrim(current_row.author_name)) < 2
    OR jsonb_array_length(current_row.sources) = 0 OR NOT public.news_sources_valid(current_row.sources) THEN
    RAISE EXCEPTION 'Publication impossible : complétez le contenu, la catégorie, l’auteur et au moins une source valide.';
  END IF;
  UPDATE public.news_articles SET status='published',published_at=now(),published_by=auth.uid(),
    scheduled_for=NULL,updated_by=auth.uid(),updated_at=now() WHERE id=p_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.archive_news_article(p_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Accès réservé aux administrateurs.';
  END IF;
  UPDATE public.news_articles SET status='archived',scheduled_for=NULL,updated_by=auth.uid(),updated_at=now()
  WHERE id=p_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Article introuvable.'; END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.save_news_article(uuid,jsonb), public.publish_news_article(uuid), public.archive_news_article(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.save_news_article(uuid,jsonb), public.publish_news_article(uuid), public.archive_news_article(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.news_sources_valid(jsonb) TO authenticated, service_role;

CREATE INDEX news_articles_public_list_idx ON public.news_articles (published_at DESC, id) WHERE status='published';
CREATE INDEX news_articles_admin_updated_idx ON public.news_articles (updated_at DESC);