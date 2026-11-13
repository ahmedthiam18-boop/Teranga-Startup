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
        OR item->>'url' ~ '^https?://[^/]*@'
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
    OR (NULLIF(p_form->>'cover_image_url', '') IS NOT NULL AND (p_form->>'cover_image_url' !~ '^https?://' OR p_form->>'cover_image_url' ~ '^https?://[^/]*@' OR char_length(p_form->>'cover_image_url') > 2000)) THEN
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